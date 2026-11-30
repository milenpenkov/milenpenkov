//! 3x3 integer convolution over an 8-bit grayscale image.
//!
//! The algorithm is mirrored exactly by `lib/bench/convolve.ts`, so both produce
//! byte-identical output (verified by `tests/unit/bench.test.ts`).
//! Interface: raw `extern "C"` exports over linear memory; no wasm-bindgen glue.

#[no_mangle]
pub extern "C" fn alloc(len: usize) -> *mut u8 {
    let mut v = Vec::<u8>::with_capacity(len);
    let p = v.as_mut_ptr();
    core::mem::forget(v);
    p
}

/// # Safety
/// `p` must come from `alloc(len)` and not be freed twice.
#[no_mangle]
pub unsafe extern "C" fn dealloc(p: *mut u8, len: usize) {
    drop(Vec::from_raw_parts(p, 0, len));
}

#[inline(always)]
fn clamp(v: i32, lo: i32, hi: i32) -> i32 {
    if v < lo { lo } else if v > hi { hi } else { v }
}

/// # Safety
/// `src` and `dst` must each point to `w * h` valid bytes; `divisor` must be non-zero.
#[no_mangle]
#[allow(clippy::too_many_arguments)]
pub unsafe extern "C" fn convolve(
    src: *const u8, dst: *mut u8, w: i32, h: i32,
    k0: i32, k1: i32, k2: i32, k3: i32, k4: i32, k5: i32, k6: i32, k7: i32, k8: i32,
    divisor: i32, bias: i32,
) {
    let n = (w * h) as usize;
    let src = core::slice::from_raw_parts(src, n);
    let dst = core::slice::from_raw_parts_mut(dst, n);
    let k = [k0, k1, k2, k3, k4, k5, k6, k7, k8];
    for y in 0..h {
        for x in 0..w {
            let mut acc: i32 = 0;
            for ky in -1..=1 {
                let yy = clamp(y + ky, 0, h - 1);
                for kx in -1..=1 {
                    let xx = clamp(x + kx, 0, w - 1);
                    acc += k[((ky + 1) * 3 + (kx + 1)) as usize] * src[(yy * w + xx) as usize] as i32;
                }
            }
            let v = acc / divisor + bias;
            dst[(y * w + x) as usize] = clamp(v, 0, 255) as u8;
        }
    }
}
