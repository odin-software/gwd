package tiempo

import (
	"math"

	"gwd/motor/cuentas"
)

// La luna, con la teoría de Jean Meeus, "Astronomical Algorithms" (2.ª edición, 1998),
// capítulo 47 (posición), 22 (nutación, la versión corta), 12 (hora sideral), 13 (de
// eclípticas a ecuatoriales), 40 (paralaje: la luna vista desde el lugar y no desde el centro
// de la Tierra) y 48 (la parte iluminada). De las tablas 47.A y 47.B van 32 términos de
// longitud y distancia y 20 de latitud; quedan fuera, entre otros, dos de longitud de
// 0.0021° y uno de distancia de 4421 m, y el error medido sigue bajo 0.02°. El error
// medido contra JPL Horizons (NASA) está en luna_test.go.
//
// Igual que el sol: sin refracción del aire, y cada producto que se suma en float64(...)
// con los ángulos de cuentas, para que dé lo mismo en arm64 y amd64.

// deltaT es la diferencia entre el tiempo terrestre (el de las fórmulas) y la hora
// universal: unos 69 segundos entre 2015 y 2030. Fuera de esos años el error es de pocos
// segundos de tiempo, que la luna recorre en menos de 0.01°.
const deltaT = 69.0 / 86400

// En las tablas: múltiplos de D, M, M' y F, y el coeficiente (millonésimas de grado para la
// longitud y la latitud, metros para la distancia).
type terminoLuna struct {
	d, m, mp, f float64
	l, r        float64
}

var tablaLR = [...]terminoLuna{
	{0, 0, 1, 0, 6288774, -20905355},
	{2, 0, -1, 0, 1274027, -3699111},
	{2, 0, 0, 0, 658314, -2955968},
	{0, 0, 2, 0, 213618, -569925},
	{0, 1, 0, 0, -185116, 48888},
	{0, 0, 0, 2, -114332, -3149},
	{2, 0, -2, 0, 58793, 246158},
	{2, -1, -1, 0, 57066, -152138},
	{2, 0, 1, 0, 53322, -170733},
	{2, -1, 0, 0, 45758, -204586},
	{0, 1, -1, 0, -40923, -129620},
	{1, 0, 0, 0, -34720, 108743},
	{0, 1, 1, 0, -30383, 104755},
	{2, 0, 0, -2, 15327, 10321},
	{0, 0, 1, 2, -12528, 0},
	{0, 0, 1, -2, 10980, 79661},
	{4, 0, -1, 0, 10675, -34782},
	{0, 0, 3, 0, 10034, -23210},
	{4, 0, -2, 0, 8548, -21636},
	{2, 1, -1, 0, -7888, 24208},
	{2, 1, 0, 0, -6766, 30824},
	{1, 0, -1, 0, -5163, -8379},
	{1, 1, 0, 0, 4987, -16675},
	{2, -1, 1, 0, 4036, -12831},
	{2, 0, 2, 0, 3994, -10445},
	{4, 0, 0, 0, 3861, -11650},
	{2, 0, -3, 0, 3665, 14403},
	{0, 1, -2, 0, -2689, -7003},
	{2, 0, -1, 2, -2602, 0},
	{2, -1, -2, 0, 2390, 10056},
	{1, 0, 1, 0, -2348, 6322},
	{2, -2, 0, 0, 2236, -9884},
}

var tablaB = [...]terminoLuna{
	{0, 0, 0, 1, 5128122, 0},
	{0, 0, 1, 1, 280602, 0},
	{0, 0, 1, -1, 277693, 0},
	{2, 0, 0, -1, 173237, 0},
	{2, 0, -1, 1, 55413, 0},
	{2, 0, -1, -1, 46271, 0},
	{2, 0, 0, 1, 32573, 0},
	{0, 0, 2, 1, 17198, 0},
	{2, 0, 1, -1, 9266, 0},
	{0, 0, 2, -1, 8822, 0},
	{2, -1, 0, -1, 8216, 0},
	{2, 0, -2, -1, 4324, 0},
	{2, 0, 1, 1, 4200, 0},
	{2, 1, 0, -1, -3359, 0},
	{2, -1, -1, 1, 2463, 0},
	{2, -1, 0, 1, 2211, 0},
	{2, -1, -1, -1, 2065, 0},
	{0, 1, -1, -1, -1870, 0},
	{4, 0, -1, -1, 1828, 0},
	{0, 1, 0, 1, -1794, 0},
}

// vuelta deja un ángulo entre 0 y 360.
func vuelta(g float64) float64 {
	g = math.Mod(g, 360)
	if g < 0 {
		g += 360
	}
	return g
}

// atan2g es atan2 en grados.
func atan2g(y, x float64) float64 { return cuentas.Atan2(y, x) / rad }

// Luna da la altura y el rumbo de la luna vistos desde el lugar, en grados, y la parte de su
// cara que se ve iluminada (0 a 1). La altura es la del centro del disco, sin refracción.
func Luna(instanteMs int64, lat, lon float64) (altura, rumbo, iluminada float64) {
	altura, rumbo, iluminada, _ = lunaConParalaje(instanteMs, lat, lon)
	return
}

// lunaConParalaje da además la paralaje horizontal, en grados (la usan las pruebas para el
// tamaño aparente del disco).
func lunaConParalaje(instanteMs int64, lat, lon float64) (altura, rumbo, iluminada, paralaje float64) {
	jdUT := float64(instanteMs)/86400000 + 2440587.5
	t := (jdUT + deltaT - 2451545) / 36525
	t2 := float64(t * t)
	t3 := float64(t2 * t)
	t4 := float64(t3 * t)

	// Capítulo 47: los argumentos.
	lp := vuelta(218.3164477 + float64(481267.88123421*t) - float64(0.0015786*t2) + t3/538841 - t4/65194000)
	d := vuelta(297.8501921 + float64(445267.1114034*t) - float64(0.0018819*t2) + t3/545868 - t4/113065000)
	m := vuelta(357.5291092 + float64(35999.0502909*t) - float64(0.0001536*t2) + t3/24490000)
	mp := vuelta(134.9633964 + float64(477198.8675055*t) + float64(0.0087414*t2) + t3/69699 - t4/14712000)
	f := vuelta(93.2720950 + float64(483202.0175233*t) - float64(0.0036539*t2) - t3/3526000 + t4/863310000)
	e := 1 - float64(0.002516*t) - float64(0.0000074*t2)
	a1 := vuelta(119.75 + float64(131.849*t))
	a2 := vuelta(53.09 + float64(479264.290*t))
	a3 := vuelta(313.45 + float64(481266.484*t))

	var sl, sr, sb float64
	for _, k := range tablaLR {
		arg := float64(k.d*d) + float64(k.m*m) + float64(k.mp*mp) + float64(k.f*f)
		fe := factorE(k.m, e)
		sl += float64(float64(k.l*fe) * sen(arg))
		sr += float64(float64(k.r*fe) * cos(arg))
	}
	for _, k := range tablaB {
		arg := float64(k.d*d) + float64(k.m*m) + float64(k.mp*mp) + float64(k.f*f)
		sb += float64(float64(k.l*factorE(k.m, e)) * sen(arg))
	}
	sl += float64(3958*sen(a1)) + float64(1962*sen(lp-f)) + float64(318*sen(a2))
	sb += -float64(2235*sen(lp)) + float64(382*sen(a3)) + float64(175*sen(a1-f)) +
		float64(175*sen(a1+f)) + float64(127*sen(lp-mp)) - float64(115*sen(lp+mp))

	lambda := lp + sl/1e6
	beta := sb / 1e6
	dist := 385000.56 + sr/1000 // km

	// Capítulo 22, la nutación corta (en segundos de arco).
	omega := vuelta(125.04452 - float64(1934.136261*t))
	ls := vuelta(280.4665 + float64(36000.7698*t))
	dpsi := -float64(17.20*sen(omega)) - float64(1.32*sen(2*ls)) - float64(0.23*sen(2*lp)) + float64(0.21*sen(2*omega))
	deps := float64(9.20*cos(omega)) + float64(0.57*cos(2*ls)) + float64(0.10*cos(2*lp)) - float64(0.09*cos(2*omega))
	lambda += dpsi / 3600
	eps0 := 23.4392911 - float64(46.8150*t)/3600 - float64(0.00059*t2)/3600 + float64(0.001813*t3)/3600
	eps := eps0 + deps/3600

	// Capítulo 13: ascensión recta y declinación.
	sl1, cl1 := sen(lambda), cos(lambda)
	sb1, cb1 := sen(beta), cos(beta)
	se, ce := sen(eps), cos(eps)
	ra := atan2g(float64(float64(sl1*ce)*cb1)-float64(sb1*se), float64(cl1*cb1))
	decl := cuentas.Asen(float64(sb1*ce)+float64(float64(cb1*se)*sl1)) / rad

	// Capítulo 12: la hora sideral de Greenwich, y la del lugar (longitud al este positiva).
	dj := jdUT - 2451545
	tu := dj / 36525
	gmst := vuelta(280.46061837 + float64(360.98564736629*dj) + float64(0.000387933*float64(tu*tu)) - float64(float64(tu*tu)*tu)/38710000)
	gast := gmst + float64(dpsi*cos(eps))/3600
	h := vuelta(gast + lon - ra)

	// Capítulo 40: la paralaje. El lugar a nivel del mar.
	paralaje = cuentas.Asen(6378.14/dist) / rad
	slat, clat := sen(lat), cos(lat)
	u := cuentas.Atan(float64(0.99664719*slat)/clat) / rad
	rs := float64(0.99664719 * sen(u))
	rc := cos(u)
	sp := sen(paralaje)
	sh, ch := sen(h), cos(h)
	sd, cd := sen(decl), cos(decl)
	den := cd - float64(float64(rc*sp)*ch)
	dra := atan2g(-float64(float64(rc*sp)*sh), den)
	declT := atan2g(float64((sd-float64(rs*sp))*cos(dra)), den)
	hT := h - dra

	// Altura y rumbo, como en el sol: 0 es el norte, 90 el este.
	sdt, cdt := sen(declT), cos(declT)
	sht, cht := sen(hT), cos(hT)
	sa := float64(slat*sdt) + float64(float64(clat*cdt)*cht)
	sa = math.Max(-1, math.Min(1, sa))
	altura = cuentas.Asen(sa) / rad
	// Rumbo desde el sur hacia el oeste (Meeus 13.5, multiplicado por cos δ'), y se gira 180.
	az := atan2g(float64(sht*cdt), float64(float64(cht*slat)*cdt)-float64(sdt*clat))
	rumbo = vuelta(az + 180)

	// Capítulo 48 (fórmula 48.4): el ángulo de fase, sin calcular el sol aparte.
	i := 180 - d - float64(6.289*sen(mp)) + float64(2.100*sen(m)) - float64(1.274*sen(2*d-mp)) -
		float64(0.658*sen(2*d)) - float64(0.214*sen(2*mp)) - float64(0.110*sen(d))
	iluminada = math.Max(0, math.Min(1, (1+cos(i))/2))
	return altura, rumbo, iluminada, paralaje
}

// factorE corrige los términos que llevan la anomalía del sol: la órbita de la Tierra se
// hace más redonda con los siglos.
func factorE(m, e float64) float64 {
	switch m {
	case 1, -1:
		return e
	case 2, -2:
		return float64(e * e)
	}
	return 1
}
