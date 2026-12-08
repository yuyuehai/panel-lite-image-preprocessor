"""Executed in a disposable subprocess. All geometry coordinates in API are um."""
import json
import math
import os
from pathlib import Path
import struct
import sys
import warnings
import gdstk
import numpy as np
from shapely import make_valid, union_all
from shapely.geometry import Polygon
from shapely.geometry.polygon import orient

MAX_ELEMENTS = int(os.getenv('GDS_MAX_ELEMENTS', '100000'))
MAX_VERTICES = int(os.getenv('GDS_MAX_VERTICES', '10000000'))
MAX_DEPTH = 64

def inspect_records(path):
    data = Path(path).read_bytes()
    offset = 0
    seen = []
    messages = []
    # These records are metadata or standard geometry handled by gdstk.
    supported = {0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,22,23,25,26,27,28,33,38,43,44,47,48,49,50,51,52,53}
    while offset < len(data):
        if offset + 4 > len(data):
            raise ValueError('损坏的 GDSII：记录头被截断')
        length, kind, _ = struct.unpack_from('>HBB', data, offset)
        if length < 4 or length % 2 or offset + length > len(data):
            raise ValueError('损坏的 GDSII：记录长度无效')
        seen.append(kind)
        if kind not in supported:
            messages.append(f'记录 0x{kind:02X} 不保证完整显示，请核对源文件（NODE/BOX 等）')
        if kind == 26 and length >= 6:
            flags = struct.unpack_from('>H', data, offset + 4)[0]
            if flags & 6:
                raise ValueError('暂不支持 STRANS 的绝对角度/绝对缩放标志；请在源工具中转换为普通变换')
        offset += length
    if len(seen) < 5 or seen[0] != 0 or seen[-1] != 4 or 3 not in seen:
        raise ValueError('不是完整的 GDSII 文件（需要 HEADER、UNITS 和 ENDLIB）')
    return list(dict.fromkeys(messages))

def multiplicity(obj):
    return max(1, obj.repetition.size)

def polygon_parts(geometry):
    if geometry.geom_type == 'Polygon':
        yield geometry
    elif hasattr(geometry, 'geoms'):
        for part in geometry.geoms:
            yield from polygon_parts(part)

def rings(geometry):
    return [{'outer': list(map(list, p.exterior.coords))[:-1],
             'holes': [list(map(list, r.coords))[:-1] for r in p.interiors]}
            for p in polygon_parts(geometry) if p.area > 0]

def parse(path, selected=None):
    logs = ['读取：校验二进制 GDSII 记录']
    notices = inspect_records(path)
    with warnings.catch_warnings(record=True) as caught:
        warnings.simplefilter('always')
        lib = gdstk.read_gds(path)
    notices.extend(str(w.message) for w in caught)
    cells = {c.name: c for c in lib.cells}
    if not cells:
        raise ValueError('文件没有可显示的 cell')
    if len(cells) != len(lib.cells):
        raise ValueError('存在同名 cell，无法确定引用对象')
    logs.append('展开前：检查缺失引用、循环与阵列规模')
    memo = {}
    def estimate(cell, active=()):
        if cell.name in active:
            raise ValueError('循环引用：' + ' → '.join((*active, cell.name)))
        if len(active) >= MAX_DEPTH:
            raise ValueError('引用层级超过 64，请扁平化部分层级')
        if cell.name in memo:
            return memo[cell.name]
        n = sum(multiplicity(p) for p in [*cell.polygons, *cell.labels])
        v = sum(len(p.points)*multiplicity(p) for p in cell.polygons)
        # Path polygonization is done only locally, before recursive expansion.
        for path_obj in cell.paths:
            pp = path_obj.to_polygons()
            n += len(pp)*multiplicity(path_obj)
            v += sum(len(p.points) for p in pp)*multiplicity(path_obj)
        instances = {}
        for ref in cell.references:
            if ref.cell_name not in cells:
                raise ValueError('缺失引用 cell：' + ref.cell_name)
            cn, cv, ci = estimate(cells[ref.cell_name], (*active, cell.name))
            m = multiplicity(ref)
            n += m*cn
            v += m*cv
            instances[ref.cell_name] = instances.get(ref.cell_name, 0) + m
            for name, count in ci.items():
                instances[name] = instances.get(name, 0) + m*count
            if n > MAX_ELEMENTS or v > MAX_VERTICES:
                raise ValueError(f'展开规模超过限制（{MAX_ELEMENTS} 元素 / {MAX_VERTICES} 顶点）；请选择较小 cell 或拆分阵列')
        if n > MAX_ELEMENTS or v > MAX_VERTICES:
            raise ValueError('本地几何数量超过限制，请拆分文件')
        memo[cell.name] = n, v, instances
        return memo[cell.name]
    for cell in lib.cells:
        estimate(cell)
    tops = [c.name for c in lib.top_level()]
    selected = selected or (tops[0] if tops else lib.cells[0].name)
    if selected not in cells:
        raise ValueError('所选 cell 不存在')
    cell = cells[selected]
    scale = lib.unit / 1e-6
    tolerance = lib.precision / 1e-6
    logs.append('展开：由 gdstk 应用 SREF/AREF、镜像、旋转与缩放')
    polygons = cell.get_polygons(apply_repetitions=True, include_paths=True, depth=None)
    labels = cell.get_labels(apply_repetitions=True, depth=None)
    total_vertices = sum(len(p.points) for p in polygons)
    if total_vertices > MAX_VERTICES or len(polygons) + len(labels) > MAX_ELEMENTS:
        raise ValueError('转换后的几何超出限制，请拆分文件')
    compact = total_vertices > 250000
    templates = {}
    groups = {}
    vertices = 0
    logs.append('转换：Path 宽度/端部转面；修复 GDS 钥匙孔轮廓为外环和内孔')
    for p in polygons:
        vertices += len(p.points)
        if vertices > MAX_VERTICES or len(polygons)+len(labels) > MAX_ELEMENTS:
            raise ValueError('转换后的几何超出限制，请拆分文件')
        coords = p.points * scale
        if not np.isfinite(coords).all():
            raise ValueError('几何包含非有限坐标')
        key = f'{p.layer}:{p.datatype}'
        group = groups.setdefault(key, {'key': key, 'kind': 'geometry', 'layer': p.layer, 'datatype': p.datatype,
                                        'count': 0, 'area_sum_um2': 0, 'shapes': [], '_geoms': []})
        group['count'] += 1
        group['area_sum_um2'] += float(p.area()) * scale**2
        if compact:
            # Repeated translated contours share one Path2D / instanced mesh.
            # Quantization is only a cache lookup; verify the actual coordinates
            # at 1e-6 of the database grid before sharing a template.
            origin = coords[0]
            normalized = coords - origin
            lookup = (key, np.round(normalized / max(tolerance * .001, 1e-15)).tobytes())
            cached = templates.get(lookup)
            if cached is not None and not np.allclose(normalized, cached[0], atol=max(tolerance * 1e-6, 1e-15), rtol=0):
                lookup = (key, normalized.tobytes())
                cached = templates.get(lookup)
            if cached is None:
                geom = make_valid(Polygon(normalized))
                shapes = rings(geom)
                for shape in shapes:
                    shape['placements'] = []
                    shape['bounds'] = list(Polygon(shape['outer'], shape['holes']).bounds)
                group['shapes'].extend(shapes)
                cached = (normalized, shapes)
                templates[lookup] = cached
            for shape in cached[1]:
                shape['placements'].append(origin.tolist())
            continue
        geom = make_valid(Polygon(coords))
        group['shapes'].extend(rings(geom))
        group['_geoms'].append(geom)
    for group in groups.values():
        geoms = group.pop('_geoms')
        if compact:
            group['union_area_um2'] = None
            group['union_status'] = 'not_computed_large_layout'
            continue
        merged = union_all(geoms, grid_size=tolerance)
        group['union_area_um2'] = merged.area
    out_labels = []
    for label in labels:
        key = f'text:{label.layer}:{label.texttype}'
        groups.setdefault(key, {'key': key, 'kind': 'label', 'layer': label.layer, 'texttype': label.texttype,
                                'count': 0, 'shapes': [], 'area_sum_um2': 0, 'union_area_um2': 0})['count'] += 1
        out_labels.append({'key': key, 'text': label.text, 'position': [float(x)*scale for x in label.origin],
                           'rotation': label.rotation, 'magnification': label.magnification, 'x_reflection': label.x_reflection})
    bbox = cell.bounding_box()
    hierarchy = [{'name': c.name, 'polygons': len(c.polygons), 'paths': len(c.paths), 'labels': len(c.labels),
                  'references': [{'cell': r.cell_name, 'instances': multiplicity(r), 'origin_um': [float(x)*scale for x in r.origin],
                                  'rotation_rad': r.rotation, 'magnification': r.magnification, 'x_reflection': r.x_reflection}
                                 for r in c.references]} for c in lib.cells]
    notices.append('Label 按 texttype 独立控制，文字以屏幕字号示意，不计入面积；材料名称不进行物理求解。')
    if compact:
        notices.append('大型版图使用重复轮廓实例化绘制，保留全部图形与工程坐标；为避免耗时布尔运算，并集面积未计算，面积之和仍完整统计。')
        notices.append('总览中小于 3 像素的轮廓使用包围框标记，放大后显示原始轮廓和空洞；统计与测距仍使用原始工程坐标。')
    return {'library': lib.name, 'unit_m': lib.unit, 'precision_m': lib.precision, 'coordinate_unit': 'um',
            'cell_count': len(cells), 'cells': hierarchy, 'top_cells': tops, 'selected_cell': selected,
            'bbox_um': None if bbox is None else [[float(x)*scale for x in point] for point in bbox],
            'polygon_count': len(polygons), 'label_count': len(labels), 'expanded_instances': memo[selected][2],
            'rendering': {'compact': compact, 'vertices': total_vertices,
                          'unique_shapes': sum(len(g['shapes']) for g in groups.values())},
            'groups': list(groups.values()), 'labels': out_labels, 'warnings': list(dict.fromkeys(notices)),
            'logs': logs + ['解析完成：等待浏览器绘制']}

if __name__ == '__main__':
    try:
        result = {'ok': True, 'data': parse(sys.argv[1], sys.argv[3] if len(sys.argv)>3 else None)}
    except Exception as exc:
        result = {'ok': False, 'error': str(exc)}
    Path(sys.argv[2]).write_text(json.dumps(result, ensure_ascii=False, allow_nan=False), encoding='utf-8')
