//! Prueba de carga del encargo m-0006, versión Rust. Hace exactamente lo mismo
//! que ../go y tiene que dar la misma suma de control.
//!
//! Datos: estructura de arreglos, doble búfer para el estado, y una rejilla
//! uniforme rehecha en cada paso con un ordenamiento por conteo que copia las
//! posiciones en el orden de las celdas.
//!
//! Uso: gwdcarga [-n 10000] [-pasos 300] [-hilos 1] [-calentar 10] [-semilla 42] [-fases 1]

use rayon::prelude::*;
use std::time::Instant;

const N_ENT: usize = 8;
const N_ESC: usize = 16;
const N_SAL: usize = 2;
// Pesos por vehículo: w1 (entrada mayor: w1[k*N_ESC+j]), b1, w2 (w2[j*N_SAL+o]), b2.
const N_PESOS: usize = N_ENT * N_ESC + N_ESC + N_ESC * N_SAL + N_SAL;
const OFF_B1: usize = N_ENT * N_ESC;
const OFF_W2: usize = OFF_B1 + N_ESC;
const OFF_B2: usize = OFF_W2 + N_ESC * N_SAL;

const DT: f32 = 1.0 / 30.0;
const AREA_POR_VEH: f32 = 100.0;
const RADIO: f32 = 15.0;
const RADIO2: f32 = 225.0;
const INV_RADIO: f32 = 1.0 / 15.0;
const V_MAX: f32 = 20.0;
const INV_V_MAX: f32 = 1.0 / 20.0;
const ACEL_MAX: f32 = 10.0;
const GIRO_MAX: f32 = 2.0;
const TROZO: usize = 1024;

/// splitmix64, idéntico al de Go.
struct Rng(u64);

impl Rng {
    fn next(&mut self) -> u64 {
        self.0 = self.0.wrapping_add(0x9E3779B97F4A7C15);
        let mut z = self.0;
        z = (z ^ (z >> 30)).wrapping_mul(0xBF58476D1CE4E5B9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94D049BB133111EB);
        z ^ (z >> 31)
    }
    fn unif(&mut self) -> f32 {
        (self.next() >> 40) as f32 * (1.0 / 16777216.0)
    }
}

#[derive(Clone)]
struct Estado {
    x: Vec<f32>,
    y: Vec<f32>,
    hx: Vec<f32>,
    hy: Vec<f32>,
    vel: Vec<f32>,
}

impl Estado {
    fn nuevo(n: usize) -> Self {
        Estado {
            x: vec![0.0; n],
            y: vec![0.0; n],
            hx: vec![0.0; n],
            hy: vec![0.0; n],
            vel: vec![0.0; n],
        }
    }
}

struct Rejilla {
    g: usize,
    inv_cel: f32,
    inicio: Vec<u32>,
    cursor: Vec<u32>,
    celda: Vec<u32>,
    sx: Vec<f32>,
    sy: Vec<f32>,
    svx: Vec<f32>,
    svy: Vec<f32>,
    sid: Vec<u32>,
}

impl Rejilla {
    fn celda_de(&self, x: f32, y: f32) -> u32 {
        let cx = ((x * self.inv_cel) as usize).min(self.g - 1);
        let cy = ((y * self.inv_cel) as usize).min(self.g - 1);
        (cy * self.g + cx) as u32
    }
}

struct Mundo {
    n: usize,
    lado: f32,
    act: Estado,
    sig: Estado,
    pesos: Vec<f32>,
    r: Rejilla,
}

/// Activación x/(1+|x|), sin funciones trascendentes.
#[inline]
fn suave(x: f32) -> f32 {
    x / (1.0 + x.abs())
}

impl Mundo {
    fn nuevo(n: usize, semilla: u64) -> Self {
        let lado = (n as f32 * AREA_POR_VEH).sqrt();
        let g = ((lado / RADIO) as usize).max(3);
        let r = Rejilla {
            g,
            inv_cel: g as f32 / lado,
            inicio: vec![0; g * g + 1],
            cursor: vec![0; g * g],
            celda: vec![0; n],
            sx: vec![0.0; n],
            sy: vec![0.0; n],
            svx: vec![0.0; n],
            svy: vec![0.0; n],
            sid: vec![0; n],
        };
        let mut act = Estado::nuevo(n);
        let mut rng = Rng(semilla);
        for i in 0..n {
            act.x[i] = rng.unif() * lado;
            act.y[i] = rng.unif() * lado;
            let (hx, hy, d2) = loop {
                let hx = 2.0 * rng.unif() - 1.0;
                let hy = 2.0 * rng.unif() - 1.0;
                let d2 = hx * hx + hy * hy;
                if d2 > 0.01 && d2 <= 1.0 {
                    break (hx, hy, d2);
                }
            };
            let inv = 1.0 / d2.sqrt();
            act.hx[i] = hx * inv;
            act.hy[i] = hy * inv;
            act.vel[i] = rng.unif() * V_MAX;
        }
        let pesos = (0..n * N_PESOS).map(|_| 2.0 * rng.unif() - 1.0).collect();
        Mundo {
            n,
            lado,
            sig: act.clone(),
            act,
            pesos,
            r,
        }
    }

    /// Ordena los vehículos por celda (conteo, estable) y copia su estado en ese orden.
    fn rehacer_rejilla(&mut self) {
        let (r, e) = (&mut self.r, &self.act);
        r.inicio.fill(0);
        for i in 0..self.n {
            let c = r.celda_de(e.x[i], e.y[i]);
            r.celda[i] = c;
            r.inicio[c as usize + 1] += 1;
        }
        for c in 1..r.inicio.len() {
            r.inicio[c] += r.inicio[c - 1];
        }
        let nc = r.cursor.len();
        r.cursor.copy_from_slice(&r.inicio[..nc]);
        for i in 0..self.n {
            let c = r.celda[i] as usize;
            let p = r.cursor[c] as usize;
            r.cursor[c] += 1;
            r.sx[p] = e.x[i];
            r.sy[p] = e.y[i];
            r.svx[p] = e.hx[i] * e.vel[i];
            r.svy[p] = e.hy[i] * e.vel[i];
            r.sid[p] = i as u32;
        }
    }
}

/// Lo que cada hilo necesita leer durante un paso; se comparte sin copiar.
struct Lectura<'a> {
    lado: f32,
    act: &'a Estado,
    pesos: &'a [f32],
    r: &'a Rejilla,
}

impl Lectura<'_> {
    /// Busca los vecinos de i en las 9 celdas de alrededor y arma los 8 sensores.
    fn sentir(&self, i: usize) -> [f32; N_ENT] {
        let (r, e) = (self.r, self.act);
        let (x, y, hx, hy) = (e.x[i], e.y[i], e.hx[i], e.hy[i]);
        let (lado, mitad) = (self.lado, self.lado * 0.5);
        let g = r.g as isize;
        let c = r.celda[i] as isize;
        let (cx, cy) = (c % g, c / g);

        let mut cuenta = 0u32;
        let (mut sdx, mut sdy, mut svx, mut svy) = (0f32, 0f32, 0f32, 0f32);
        let mut mejor = RADIO2;
        let (mut ndx, mut ndy) = (0f32, 0f32);
        for oy in -1..=1 {
            let yy = (cy + oy).rem_euclid(g);
            for ox in -1..=1 {
                let xx = (cx + ox).rem_euclid(g);
                let cc = (yy * g + xx) as usize;
                let (a, b) = (r.inicio[cc] as usize, r.inicio[cc + 1] as usize);
                for p in a..b {
                    if r.sid[p] as usize == i {
                        continue;
                    }
                    let mut dx = r.sx[p] - x;
                    if dx > mitad {
                        dx -= lado;
                    } else if dx < -mitad {
                        dx += lado;
                    }
                    let mut dy = r.sy[p] - y;
                    if dy > mitad {
                        dy -= lado;
                    } else if dy < -mitad {
                        dy += lado;
                    }
                    let d2 = dx * dx + dy * dy;
                    if d2 >= RADIO2 {
                        continue;
                    }
                    cuenta += 1;
                    sdx += dx;
                    sdy += dy;
                    svx += r.svx[p];
                    svy += r.svy[p];
                    if d2 < mejor {
                        (mejor, ndx, ndy) = (d2, dx, dy);
                    }
                }
            }
        }

        let mut ent = [0f32; N_ENT];
        ent[0] = cuenta as f32 * 0.125;
        ent[7] = e.vel[i] * INV_V_MAX;
        if cuenta == 0 {
            return ent;
        }
        // Marco del vehículo: adelante (hx, hy) y a la izquierda (-hy, hx).
        ent[1] = (ndx * hx + ndy * hy) * INV_RADIO;
        ent[2] = (ndy * hx - ndx * hy) * INV_RADIO;
        let inv = 1.0 / cuenta as f32;
        let (mx, my) = (sdx * inv, sdy * inv);
        ent[3] = (mx * hx + my * hy) * INV_RADIO;
        ent[4] = (my * hx - mx * hy) * INV_RADIO;
        let (vx, vy) = (svx * inv, svy * inv);
        ent[5] = (vx * hx + vy * hy) * INV_V_MAX;
        ent[6] = (vy * hx - vx * hy) * INV_V_MAX;
        ent
    }

    /// Paso completo de un vehículo: sentir, pensar, mover. Devuelve x, y, hx, hy, vel.
    #[inline]
    fn vehiculo(&self, i: usize) -> (f32, f32, f32, f32, f32) {
        let ent = self.sentir(i);
        let (o0, o1) = pensar(&self.pesos[i * N_PESOS..(i + 1) * N_PESOS], &ent);
        self.mover(i, o0, o1)
    }

    fn mover(&self, i: usize, o0: f32, o1: f32) -> (f32, f32, f32, f32, f32) {
        let e = self.act;
        let giro = suave(o0) * GIRO_MAX;
        let acel = suave(o1) * ACEL_MAX;
        let v = (e.vel[i] + acel * DT).clamp(0.0, V_MAX);
        // Girar un ángulo a pequeño: cos a ≈ 1 - a²/2, sen a ≈ a, y renormalizar.
        let a = giro * DT;
        let c = 1.0 - 0.5 * a * a;
        let hx = e.hx[i] * c - e.hy[i] * a;
        let hy = e.hx[i] * a + e.hy[i] * c;
        let inv = 1.0 / (hx * hx + hy * hy).sqrt();
        let (hx, hy) = (hx * inv, hy * inv);
        let paso = v * DT;
        let mut x = e.x[i] + hx * paso;
        let mut y = e.y[i] + hy * paso;
        if x < 0.0 {
            x += self.lado;
        } else if x >= self.lado {
            x -= self.lado;
        }
        if y < 0.0 {
            y += self.lado;
        } else if y >= self.lado {
            y -= self.lado;
        }
        (x, y, hx, hy, v)
    }
}

/// La red, escrita con iteradores como se escribe en Rust.
#[inline]
fn pensar(w: &[f32], ent: &[f32; N_ENT]) -> (f32, f32) {
    let mut h = [0f32; N_ESC];
    h.copy_from_slice(&w[OFF_B1..OFF_B1 + N_ESC]);
    for (fila, &xk) in w[..OFF_B1].chunks_exact(N_ESC).zip(ent) {
        for (hj, &wj) in h.iter_mut().zip(fila) {
            *hj += wj * xk;
        }
    }
    let (mut o0, mut o1) = (w[OFF_B2], w[OFF_B2 + 1]);
    for (par, &hj) in w[OFF_W2..OFF_B2].chunks_exact(N_SAL).zip(&h) {
        let hj = suave(hj);
        o0 += par[0] * hj;
        o1 += par[1] * hj;
    }
    (o0, o1)
}

impl Mundo {
    fn paso(&mut self, hilos: usize) {
        self.rehacer_rejilla();
        let lec = Lectura {
            lado: self.lado,
            act: &self.act,
            pesos: &self.pesos,
            r: &self.r,
        };
        let s = &mut self.sig;
        let escribir = |base: usize,
                        x: &mut [f32],
                        y: &mut [f32],
                        hx: &mut [f32],
                        hy: &mut [f32],
                        v: &mut [f32]| {
            for k in 0..x.len() {
                (x[k], y[k], hx[k], hy[k], v[k]) = lec.vehiculo(base + k);
            }
        };
        if hilos <= 1 {
            escribir(0, &mut s.x, &mut s.y, &mut s.hx, &mut s.hy, &mut s.vel);
        } else {
            // rayon reparte trozos de 1024 vehículos y los hilos libres se roban trabajo.
            (
                s.x.par_chunks_mut(TROZO),
                s.y.par_chunks_mut(TROZO),
                s.hx.par_chunks_mut(TROZO),
                s.hy.par_chunks_mut(TROZO),
                s.vel.par_chunks_mut(TROZO),
            )
                .into_par_iter()
                .enumerate()
                .for_each(|(t, (x, y, hx, hy, v))| escribir(t * TROZO, x, y, hx, hy, v));
        }
        std::mem::swap(&mut self.act, &mut self.sig);
    }

    /// Lo mismo que paso en un hilo, pero en pasadas separadas (sentir, pensar,
    /// mover) para medir cada fase con reloj y compararla con Go.
    fn paso_fases(&mut self, t: &mut [f64; 4], ent: &mut [[f32; N_ENT]], sal: &mut [(f32, f32)]) {
        let a = Instant::now();
        self.rehacer_rejilla();
        let b = Instant::now();
        let lec = Lectura {
            lado: self.lado,
            act: &self.act,
            pesos: &self.pesos,
            r: &self.r,
        };
        for (i, e) in ent.iter_mut().enumerate() {
            *e = lec.sentir(i);
        }
        let c = Instant::now();
        for (i, (s, e)) in sal.iter_mut().zip(ent.iter()).enumerate() {
            *s = pensar(&self.pesos[i * N_PESOS..(i + 1) * N_PESOS], e);
        }
        let d = Instant::now();
        let sig = &mut self.sig;
        for (i, &(o0, o1)) in sal.iter().enumerate() {
            (sig.x[i], sig.y[i], sig.hx[i], sig.hy[i], sig.vel[i]) = lec.mover(i, o0, o1);
        }
        let e = Instant::now();
        std::mem::swap(&mut self.act, &mut self.sig);
        for (k, (p, q)) in [(a, b), (b, c), (c, d), (d, e)].into_iter().enumerate() {
            t[k] += (q - p).as_secs_f64();
        }
    }

    /// FNV-1a sobre los bits del estado final, en orden.
    fn suma_control(&self) -> u64 {
        let mut h: u64 = 0xcbf29ce484222325;
        let e = &self.act;
        for i in 0..self.n {
            for v in [e.x[i], e.y[i], e.hx[i], e.hy[i], e.vel[i]] {
                h ^= v.to_bits() as u64;
                h = h.wrapping_mul(0x100000001b3);
            }
        }
        h
    }
}

fn main() {
    let (mut n, mut pasos, mut calentar, mut hilos, mut semilla) =
        (10000usize, 300usize, 10usize, 1usize, 42u64);
    let mut fases = false;
    let args: Vec<String> = std::env::args().collect();
    let mut k = 1;
    while k + 1 < args.len() {
        let v = &args[k + 1];
        match args[k].as_str() {
            "-n" => n = v.parse().unwrap(),
            "-pasos" => pasos = v.parse().unwrap(),
            "-calentar" => calentar = v.parse().unwrap(),
            "-hilos" => hilos = v.parse().unwrap(),
            "-semilla" => semilla = v.parse().unwrap(),
            "-fases" => fases = v == "1",
            otro => panic!("argumento desconocido: {otro}"),
        }
        k += 2;
    }
    rayon::ThreadPoolBuilder::new()
        .num_threads(hilos)
        .build_global()
        .unwrap();

    let mut m = Mundo::nuevo(n, semilla);
    for _ in 0..calentar {
        m.paso(hilos);
    }
    if fases {
        let mut ent = vec![[0f32; N_ENT]; n];
        let mut sal = vec![(0f32, 0f32); n];
        let mut t = [0f64; 4];
        for _ in 0..pasos {
            m.paso_fases(&mut t, &mut ent, &mut sal);
        }
        let ms = |x: f64| x * 1000.0 / pasos as f64;
        println!(
            "lang=rust red=iter n={n} fases=1 rejilla={:.4} sentir={:.4} pensar={:.4} mover={:.4} suma={:016x}",
            ms(t[0]), ms(t[1]), ms(t[2]), ms(t[3]), m.suma_control()
        );
        return;
    }
    let t0 = Instant::now();
    for _ in 0..pasos {
        m.paso(hilos);
    }
    let ms_paso = t0.elapsed().as_secs_f64() * 1000.0 / pasos as f64;
    println!(
        "lang=rust red=iter n={n} hilos={hilos} pasos={pasos} ms_paso={ms_paso:.4} veces_real={:.2} suma={:016x}",
        1000.0 / 30.0 / ms_paso,
        m.suma_control()
    );
}
