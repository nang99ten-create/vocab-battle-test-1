"""Cắt bảng ảnh Levi Hydrosmind v2 (nền trong suốt) thành từng khung.

clusters(alpha, seeds): tách các hình trong một bảng bằng vùng liền nhau; giọt nước và tua rời
được gắn dần vào hình gần nhất, nên không cắt ngang hình dù hai hình lấn cột của nhau.
"""
import cv2
import numpy as np

SOLID = 40


def clean(im, floor=8):
    """Bỏ lớp sương mờ phủ khắp ảnh (alpha <= floor), kéo phần đặc về đúng 255."""
    a = im[..., 3].astype(np.float32)
    a = np.clip((a - floor) * 255 / (248 - floor), 0, 255)
    out = im.copy()
    out[..., 3] = a.astype(np.uint8)
    out[out[..., 3] == 0] = 0
    return out


def clusters(alpha, cells, down=2):
    """cells: danh sách ô gợi ý (x0, y0, x1, y1), mỗi ô một hình. Trả về bản đồ nhãn 1..n."""
    h, w = alpha.shape
    small = cv2.resize(alpha, (w // down, h // down), interpolation=cv2.INTER_AREA)
    n, lab, st, cen = cv2.connectedComponentsWithStats((small > SOLID).astype(np.uint8), connectivity=8)
    owner = np.zeros(n, int)
    order = np.argsort(-st[:, 4])
    for k, (x0, y0, x1, y1) in enumerate(cells, 1):
        for c in order:
            if c and not owner[c] and x0 <= cen[c][0] * down < x1 and y0 <= cen[c][1] * down < y1:
                owner[c] = k
                break
    todo = [c for c in range(1, n) if not owner[c] and st[c, 4] >= 2]
    boxes = {c: st[c][:4] for c in todo}

    def dist_map(k):
        return cv2.distanceTransform((~np.isin(lab, np.where(owner == k)[0])).astype(np.uint8), cv2.DIST_L2, 5)

    def gap(c, dm):
        x, y, bw, bh = boxes[c]
        return dm[y:y + bh, x:x + bw][lab[y:y + bh, x:x + bw] == c].min()

    maps = {k: dist_map(k) for k in range(1, len(cells) + 1)}
    near = {c: min((gap(c, maps[k]), k) for k in maps) for c in todo}
    while todo:
        c = min(todo, key=lambda q: near[q][0])
        k = near[c][1]
        owner[c] = k
        todo.remove(c)
        x, y, bw, bh = boxes[c]
        one = (lab != c).astype(np.uint8)
        extra = cv2.distanceTransform(one, cv2.DIST_L2, 5)
        for q in todo:
            g = gap(q, extra)
            if g < near[q][0]:
                near[q] = (g, k)
    seed = owner[lab]
    # Quầng sáng mờ quanh mỗi hình thuộc về hình gần nhất.
    _, vor = cv2.distanceTransformWithLabels((seed == 0).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    table = np.zeros(vor.max() + 1, int)
    table[vor[seed > 0]] = seed[seed > 0]
    return cv2.resize(table[vor].astype(np.uint8), (w, h), interpolation=cv2.INTER_NEAREST)


def split(im, cols, rows, cuts=None):
    """cuts: ranh giới cột gợi ý khi ba hình không chia đều một phần ba."""
    h, w = im.shape[:2]
    cells = [(a, 0, b, h) for a, b in zip([0, *cuts], [*cuts, w])] if cuts else [(w * c / cols, h * r / rows, w * (c + 1) / cols, h * (r + 1) / rows) for r in range(rows) for c in range(cols)]
    lab = clusters(im[..., 3], cells)
    out = []
    for k in range(1, len(cells) + 1):
        one = im.copy()
        one[lab != k] = 0
        out.append(one)
    return out


def bbox(im, t=0, pad=0):
    ys, xs = np.where(im[..., 3] > t)
    h, w = im.shape[:2]
    return max(0, xs.min() - pad), max(0, ys.min() - pad), min(w, xs.max() + 1 + pad), min(h, ys.max() + 1 + pad)


def defringe(im, solid=235):
    """Viền bán trong suốt lấy màu của điểm đặc gần nhất, để không còn viền trắng quanh người."""
    a = im[..., 3]
    core = (a >= solid).astype(np.uint8)
    _, near = cv2.distanceTransformWithLabels(1 - core, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    ys, xs = np.where(core > 0)
    table = np.zeros((near.max() + 1, 3), np.uint8)
    table[near[ys, xs]] = im[ys, xs, :3]
    out = im.copy()
    edge = (a > 0) & (core == 0)
    out[edge, :3] = table[near[edge]]
    return out


def dehaze(im, white=200, core=4, grow=9):
    """Xoá mảng trắng mịn còn sót của nền cũ, giữ bọt sóng.

    Bọt sóng là các vệt mảnh xen viền xanh; nền sót là mảng trắng rộng. Vùng trắng còn lại sau khi
    co vào `core` px là nền: đổi độ trắng thành độ trong (như tách nền trắng), màu vàng/xanh nhạt
    của quầng sáng vẫn còn.
    """
    rgb = im[..., :3].astype(np.float32)
    low = rgb.min(2)
    pale = ((low > white) & (im[..., 3] > 0)).astype(np.uint8)
    # Viền trong suốt cũng tính là nền để mảng sương sát mép không bị bỏ sót.
    field = pale | (im[..., 3] < 12)
    disk = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
    seed = cv2.erode(field.astype(np.uint8), disk(core))
    haze = seed
    for _ in range(grow):
        haze = cv2.dilate(haze, disk(1)) & field.astype(np.uint8)
    soft = cv2.GaussianBlur((haze & pale).astype(np.float32), (0, 0), 1.0) * pale
    keep = np.clip(1 - low / 255, 0, 1)
    factor = 1 - soft * (1 - keep)
    out = im.copy()
    solid = np.maximum(keep, 1e-3)[..., None]
    pure = np.clip((rgb - 255 * (1 - solid)) / solid, 0, 255)
    out[..., :3] = np.clip(rgb * (1 - soft[..., None]) + pure * soft[..., None], 0, 255).astype(np.uint8)
    out[..., 3] = np.clip(im[..., 3] * factor, 0, 255).astype(np.uint8)
    return out
