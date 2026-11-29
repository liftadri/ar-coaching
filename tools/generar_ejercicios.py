# Generador de la librería ampliada de ejercicios (nov 2026)
# Cada familia: (grupo, patron, lista de (nombre, material))
import json, re, unicodedata, itertools

OUT = []
def add(nombre, grupo, patron, material):
    OUT.append({"nombre": nombre.strip(), "grupo": grupo, "patron": patron, "material": material})

FULL = {"con barra", "con mancuernas", "en multipower", "en máquina", "con mancuerna", "con kettlebell", ""}
def combos(bases, mats, grupo, patron, mods=("",), full=None):
    for b in bases:
        for i, (m, mn) in enumerate(mats):
            ok = (full is None and (m in FULL or i == 0)) or (full is not None and m in full)
            for md in (mods if ok else ("",)):
                n = " ".join(x for x in [b, m, md] if x)
                add(n, grupo, patron, mn)

# ---------- materiales habituales ----------
BAR = ("con barra", "Barra"); MB = ("con mancuernas", "Mancuernas"); M1 = ("con mancuerna", "Mancuerna")
KB = ("con kettlebell", "Kettlebell"); KB2 = ("con dos kettlebells", "Kettlebells"); SM = ("en multipower", "Multipower")
MAQ = ("en máquina", "Máquina"); POL = ("en polea", "Polea"); BAN = ("con banda elástica", "Banda elástica")
PC = ("", "Peso corporal"); TRX = ("en TRX", "TRX"); LM = ("en landmine", "Barra + landmine")
SSB = ("con barra de seguridad (SSB)", "Barra de seguridad"); HEX = ("con barra hexagonal", "Barra hexagonal")
SB = ("con saco (sandbag)", "Sandbag"); CH = ("con chaleco lastrado", "Chaleco lastrado"); DISC = ("con disco", "Disco")
BM = ("con balón medicinal", "Balón medicinal"); BZ = ("con barra Z", "Barra Z")
BOSU = ("sobre BOSU", "BOSU"); FIT = ("sobre fitball", "Fitball"); ESP = ("sobre esterilla de espuma", "Superficie inestable")
POLI = ("en polea isoinercial", "Polea isoinercial"); CAD = ("con cadenas", "Barra + cadenas"); BBAN = ("con barra y bandas", "Barra + bandas")
CIN = ("en cinturón (belt squat)", "Máquina belt squat"); PALO = ("con pica", "Pica")

# ================= DOMINANTE DE RODILLA =================
G, P = "Cuádriceps, glúteo", "Dominante de rodilla"
combos(["Sentadilla trasera"], [BAR, SM, SSB, CAD, BBAN], G, P, ["", "con pausa abajo", "a cajón", "con talones elevados", "barra alta", "barra baja", "excéntrica lenta (4 s)", "1 y 1/4", "parcial (rango superior)", "anderson (desde pines)"])
combos(["Sentadilla frontal"], [BAR, SM, ("con kettlebells en rack", "Kettlebells"), ("con mancuernas en rack", "Mancuernas")], "Cuádriceps", P, ["", "con pausa abajo", "con talones elevados", "a cajón", "agarre cruzado", "excéntrica lenta (4 s)"])
combos(["Sentadilla goblet"], [M1, KB, ("con disco", "Disco"), ("con balón medicinal", "Balón medicinal")], "Cuádriceps", P, ["", "con pausa abajo", "con talones elevados", "a cajón", "sobre BOSU (lado plano)", "con banda en rodillas", "1 y 1/4"])
combos(["Sentadilla Zercher"], [BAR, SB], "Cuádriceps, core", P, ["", "con pausa abajo", "a cajón"])
combos(["Sentadilla overhead"], [BAR, ("con mancuerna", "Mancuerna"), ("con kettlebell", "Kettlebell"), ("con disco", "Disco"), PALO], "Cuádriceps, hombro, core", P, ["", "con pausa abajo", "con agarre de arrancada"])
combos(["Sentadilla sumo"], [M1, KB, BAR], "Cuádriceps, aductores, glúteo", P, ["", "con pausa abajo", "con talones elevados"])
combos(["Sentadilla"], [PC, CH, BAN, TRX, ("con banda en rodillas", "Banda elástica"), ("sobre BOSU", "BOSU"), ("con brazos al frente", "Peso corporal"), ("con manos en la nuca", "Peso corporal"), ("pistola asistida", "TRX"), ("con fitball en la pared", "Fitball")], "Cuádriceps, glúteo", P)
combos(["Sentadilla con salto"], [PC, CH, ("con mancuernas", "Mancuernas"), ("con barra hexagonal", "Barra hexagonal"), ("con chaleco", "Chaleco lastrado")], "Potencia de piernas", "Salto vertical")
combos(["Sentadilla hack"], [MAQ, ("inversa en máquina", "Máquina")], "Cuádriceps", P, ["", "con pausa abajo", "pies bajos", "pies altos", "unilateral", "excéntrica lenta (4 s)"])
combos(["Sentadilla péndulo"], [("", "Máquina")], "Cuádriceps", P, ["con pausa abajo", "unilateral", "excéntrica lenta (4 s)", "parcial"])
combos(["Sentadilla"], [CIN], "Cuádriceps, glúteo", P, ["", "con pausa abajo", "con talones elevados", "caminando"])
combos(["Sentadilla"], [("en landmine", "Barra + landmine")], "Cuádriceps, glúteo", P, ["", "con pausa abajo", "con salto"])
combos(["Sentadilla"], [("con polea baja", "Polea"), ("con sandbag al hombro", "Sandbag"), ("con kettlebell en rack unilateral", "Kettlebell"), ("cosaca", "Peso corporal"), ("cosaca con kettlebell", "Kettlebell"), ("cosaca con mancuerna", "Mancuerna"), ("Jefferson", "Barra"), ("Hatfield", "Barra de seguridad"), ("ciclista con talones elevados", "Mancuernas"), ("isométrica en pared con mancuernas", "Mancuernas"), ("isométrica en pared unilateral", "Peso corporal")], "Cuádriceps, glúteo", P)
combos(["Sentadilla a una pierna (pistol)"], [PC, ("a cajón", "Cajón"), ("con contrapeso", "Disco"), ("con TRX", "TRX"), ("con mancuerna", "Mancuerna"), ("sobre BOSU", "BOSU")], "Cuádriceps, glúteo", "Unilateral de rodilla")
combos(["Sentadilla skater"], [PC, ("con contrapeso", "Disco"), ("con mancuernas", "Mancuernas"), ("desde déficit", "Peso corporal")], "Cuádriceps, glúteo", "Unilateral de rodilla")
combos(["Sentadilla búlgara"], [PC, BAR, ("con mancuerna homolateral", "Mancuerna"), ("con mancuerna contralateral", "Mancuerna"), KB, ("con kettlebells en rack", "Kettlebells"), SM, SSB, LM, ("con pie trasero en TRX", "TRX"), ("con pie trasero en fitball", "Fitball"), ("con pie delantero en BOSU", "BOSU"), ("con chaleco lastrado", "Chaleco lastrado"), ("con banda elástica", "Banda elástica"), ("en polea", "Polea"), ("con déficit", "Mancuernas")], "Cuádriceps, glúteo", "Unilateral de rodilla", ["", "con pausa abajo", "con salto"] )
combos(["Split squat"], [PC, MB, BAR, KB, SM, LM, SSB, ("con pie delantero elevado", "Mancuernas"), ("sobre BOSU", "BOSU"), ("isométrico", "Mancuernas"), ("con banda en rodilla (TKE)", "Banda elástica")], "Cuádriceps, glúteo", "Unilateral de rodilla", ["", "con pausa abajo"])
for d, pat in [("hacia delante", "Unilateral de rodilla"), ("atrás", "Unilateral de rodilla"), ("lateral", "Unilateral de rodilla"), ("cruzada (curtsy)", "Unilateral de rodilla"), ("caminando", "Unilateral de rodilla"), ("en diagonal (45°)", "Unilateral de rodilla"), ("con giro de tronco", "Unilateral de rodilla"), ("en déficit", "Unilateral de rodilla"), ("con rodilla arriba al final", "Unilateral de rodilla")]:
    combos([f"Zancada {d}"], [PC, MB, BAR, KB, ("con kettlebells en rack", "Kettlebells"), SM, LM, SSB, SB, CH, ("con mancuerna por encima de la cabeza", "Mancuerna"), ("con disco por encima de la cabeza", "Disco"), BOSU, ESP, ("en polea", "Polea"), ("con banda elástica", "Banda elástica")], "Cuádriceps, glúteo", pat)
combos(["Zancada con salto alterno"], [PC, CH, MB], "Potencia de piernas", "Salto vertical")
combos(["Subida al cajón (step-up)"], [PC, MB, BAR, KB, SSB, LM, CH, SB, ("con mancuerna por encima de la cabeza", "Mancuerna")], "Cuádriceps, glúteo", "Unilateral de rodilla", ["", "lateral", "cruzado", "con rodilla arriba", "excéntrico lento", "desde déficit"])
combos(["Step-down"], [PC, MB, M1, ("frontal", "Escalón"), ("lateral", "Escalón"), ("con banda en rodilla", "Banda elástica"), ("controlando el valgo", "Escalón")], "Cuádriceps (control)", "Unilateral de rodilla")
combos(["Prensa de piernas"], [("45°", "Prensa"), ("horizontal", "Prensa"), ("vertical", "Prensa"), ("en máquina de palanca", "Máquina")], "Cuádriceps, glúteo", P, ["", "unilateral", "pies altos", "pies bajos", "pies juntos", "pies abiertos", "con pausa abajo", "excéntrica lenta (4 s)"])
combos(["Extensión de cuádriceps"], [MAQ, ("con banda elástica", "Banda elástica"), ("con lastre en tobillo", "Tobillera lastrada"), ("en polea baja", "Polea")], "Cuádriceps", "Aislamiento", ["", "unilateral", "con pausa arriba", "excéntrica lenta", "isométrica a 60°", "isométrica a 90°", "parcial (0-60°)"])
combos(["Sissy squat"], [PC, ("en máquina", "Máquina"), ("con disco", "Disco"), ("con apoyo de manos", "Peso corporal"), ("con banda", "Banda elástica")], "Cuádriceps", "Aislamiento")
combos(["Extensión de rodilla nórdica inversa"], [PC, ("con banda elástica", "Banda elástica"), ("con lastre", "Disco")], "Cuádriceps, flexores de cadera", "Excéntrico")
combos(["Sentadilla española"], [("con banda", "Banda elástica"), ("isométrica", "Banda elástica"), ("con mancuerna goblet", "Mancuerna"), ("con talones elevados", "Banda elástica")], "Cuádriceps / tendón rotuliano", P)
combos(["Sentadilla en tabla declinada"], [PC, ("unilateral", "Tabla declinada"), ("con mancuernas", "Mancuernas"), ("isométrica", "Tabla declinada")], "Cuádriceps / tendón rotuliano", P)

# ================= BISAGRA / CADENA POSTERIOR =================
G, P = "Isquios, glúteo", "Bisagra de cadera"
combos(["Peso muerto convencional"], [BAR, CAD, BBAN, ("con barra de déficit", "Barra")], "Cadena posterior", P, ["", "con pausa bajo la rodilla", "desde bloques", "en déficit", "con agarre mixto", "con agarre de gancho", "excéntrico lento"])
combos(["Peso muerto sumo"], [BAR, KB, M1, BBAN], "Cadena posterior, aductores", P, ["", "con pausa bajo la rodilla", "desde bloques", "en déficit"])
combos(["Peso muerto"], [HEX, MB, KB, KB2, SB, LM, SM, ("con polea baja", "Polea")], "Cadena posterior", P, ["", "con pausa", "desde bloques", "en déficit"])
combos(["Peso muerto con barra hexagonal con salto"], [("", "Barra hexagonal")], "Potencia de piernas", "Salto vertical")
combos(["Peso muerto rumano"], [BAR, MB, KB, KB2, SM, LM, ("en polea baja", "Polea"), ("con banda elástica", "Banda elástica"), SB, ("con barra hexagonal", "Barra hexagonal")], G, P, ["", "con pausa abajo", "excéntrico lento (4 s)", "con déficit", "con banda en caderas"])
combos(["Peso muerto rumano a una pierna"], [PC, M1, MB, KB, BAR, LM, ("en polea", "Polea"), ("con apoyo en pared", "Mancuerna"), ("sobre BOSU", "BOSU"), ("con banda elástica", "Banda elástica")], G, "Bisagra unilateral", ["", "contralateral", "homolateral"])
combos(["Peso muerto rumano kickstand"], [MB, KB, BAR, LM], G, "Bisagra unilateral")
combos(["Peso muerto piernas rígidas"], [BAR, MB, SM], G, P)
combos(["Buenos días"], [BAR, SSB, ("con banda elástica", "Banda elástica"), SM, ("sentado", "Barra"), ("a una pierna", "Barra"), ("con kettlebell en el pecho", "Kettlebell")], "Isquios, espalda baja", P)
combos(["Hiperextensión"], [("a 45°", "Banco de hiperextensiones"), ("a 90°", "Banco GHD"), ("inversa", "Banco"), ("inversa en máquina", "Máquina")], "Espalda baja, glúteo", "Extensión de cadera", ["", "con disco", "con barra", "con banda", "unilateral", "con pausa arriba", "isométrica"])
combos(["Pull-through"], [("en polea", "Polea"), ("con banda elástica", "Banda elástica"), ("con kettlebell", "Kettlebell")], "Glúteo, isquios", P)
combos(["Swing"], [KB, M1, ("con kettlebell a una mano", "Kettlebell"), ("con kettlebell alterno", "Kettlebell"), ("americano con kettlebell", "Kettlebell"), ("con dos kettlebells", "Kettlebells"), ("con kettlebell con banda", "Kettlebell + banda")], "Glúteo, isquios", "Bisagra balística")
combos(["Curl nórdico"], [PC, ("asistido con banda", "Banda elástica"), ("con lastre", "Disco"), ("en máquina", "Máquina"), ("parcial (excéntrico)", "Peso corporal"), ("en banco declinado", "Banco")], "Isquiosurales", "Excéntrico")
combos(["Curl femoral"], [("tumbado en máquina", "Máquina"), ("sentado en máquina", "Máquina"), ("de pie en máquina", "Máquina"), ("con mancuerna tumbado", "Mancuerna"), ("en polea de pie", "Polea"), ("con banda tumbado", "Banda elástica"), ("con fitball", "Fitball"), ("con deslizadores", "Deslizadores"), ("en TRX", "TRX"), ("en GHD", "Banco GHD")], "Isquiosurales", "Aislamiento", ["", "unilateral", "excéntrico lento", "con pausa"])
combos(["Puente de isquios"], [PC, ("con pies en banco", "Banco"), ("unilateral", "Peso corporal"), ("isométrico con pies en cajón", "Cajón"), ("con pies en fitball", "Fitball"), ("con rodilla extendida (isométrico)", "Peso corporal"), ("largo con talones", "Peso corporal")], "Isquiosurales", "Extensión de cadera")
combos(["Hip thrust"], [BAR, SM, MAQ, M1, KB, BAN, ("con banda en rodillas", "Barra + banda"), PC, ("sobre BOSU", "BOSU"), ("con pies en fitball", "Fitball"), LM, ("con sandbag", "Sandbag")], "Glúteo", "Extensión de cadera", ["", "unilateral", "con pausa arriba", "B-stance"])
combos(["Puente de glúteo"], [PC, BAR, M1, ("con banda en rodillas", "Banda elástica"), ("con pies elevados", "Banco"), ("sobre fitball", "Fitball"), ("con disco", "Disco")], "Glúteo", "Extensión de cadera", ["", "unilateral", "con pausa arriba", "isométrico"])
combos(["Frog pump"], [PC, M1, BAN], "Glúteo", "Extensión de cadera")
combos(["Patada de glúteo"], [("en polea", "Polea"), ("en máquina", "Máquina"), ("en cuadrupedia con banda", "Banda elástica"), ("en cuadrupedia con lastre", "Tobillera lastrada"), ("en multipower", "Multipower")], "Glúteo", "Extensión de cadera")
combos(["Abducción de cadera"], [("sentado en máquina", "Máquina"), ("en polea de pie", "Polea"), ("tumbado de lado", "Peso corporal"), ("tumbado de lado con banda", "Banda elástica"), ("con banda de pie", "Banda elástica"), ("inclinado hacia delante en máquina", "Máquina")], "Glúteo medio", "Aislamiento")
combos(["Aducción de cadera"], [("sentado en máquina", "Máquina"), ("en polea de pie", "Polea"), ("tumbado de lado", "Peso corporal"), ("con fitball (isométrica)", "Fitball"), ("con banda", "Banda elástica")], "Aductores", "Aislamiento")
combos(["Plancha Copenhagen"], [("corta (rodilla apoyada)", "Banco"), ("larga (pie apoyado)", "Banco"), ("dinámica", "Banco"), ("con elevación de pierna", "Banco")], "Aductores, core", "Antiflexión lateral")
combos(["Monster walk"], [("con banda en rodillas", "Banda elástica"), ("con banda en tobillos", "Banda elástica"), ("con banda en pies", "Banda elástica")], "Glúteo medio", "Aislamiento")
combos(["Paso lateral"], [("con banda en rodillas", "Banda elástica"), ("con banda en tobillos", "Banda elástica"), ("en sentadilla con banda", "Banda elástica"), ("con polea", "Polea")], "Glúteo medio", "Aislamiento")
combos(["Clamshell"], [PC, ("con banda", "Banda elástica"), ("en plancha lateral", "Banda elástica")], "Glúteo medio", "Aislamiento")
combos(["Fire hydrant"], [PC, ("con banda", "Banda elástica"), ("con lastre", "Tobillera lastrada")], "Glúteo medio", "Aislamiento")
combos(["Hip airplane"], [PC, ("asistido", "Peso corporal"), ("con mancuerna", "Mancuerna")], "Glúteo, control de cadera", "Equilibrio")

# ================= EMPUJE HORIZONTAL =================
G, P = "Pecho, tríceps", "Empuje horizontal"
for ang in ["", "inclinado", "declinado"]:
    base = "Press de banca" + (" " + ang if ang else "")
    combos([base], [BAR, MB, SM, ("con kettlebells", "Kettlebells"), CAD, BBAN, ("con barra de agarre neutro (Swiss bar)", "Barra Swiss"), ("con barra de bambú y kettlebells colgando", "Barra + kettlebells")], "Pecho, tríceps", P, ["", "con pausa en el pecho", "agarre cerrado", "agarre ancho", "con pies en el banco", "excéntrico lento (4 s)", "desde pines"])
combos(["Press de banca a un brazo"], [M1, KB], G, P, ["", "en banco plano", "en banco inclinado"])
combos(["Press de banca alterno"], [MB, KB2], G, P)
combos(["Press con mancuernas"], [("sobre fitball", "Fitball + mancuernas"), ("en el suelo (floor press)", "Mancuernas"), ("con agarre neutro", "Mancuernas"), ("con agarre en martillo inclinado", "Mancuernas"), ("en banco con giro (Arnold de pecho)", "Mancuernas")], G, P)
combos(["Floor press"], [BAR, MB, KB, ("a un brazo", "Mancuerna")], G, P, ["", "con pausa"])
combos(["Press de pecho"], [("en máquina", "Máquina"), ("en máquina de palanca", "Máquina"), ("inclinado en máquina", "Máquina"), ("declinado en máquina", "Máquina"), ("en polea de pie", "Polea"), ("en polea a una mano", "Polea"), ("con banda elástica de pie", "Banda elástica"), ("en landmine a dos manos", "Barra + landmine"), ("en polea isoinercial", "Polea isoinercial")], G, P, ["", "unilateral"])
combos(["Aperturas"], [MB, ("en polea", "Polea"), ("en polea baja", "Polea"), ("en polea alta", "Polea"), ("en máquina (contractora)", "Máquina"), ("con banda elástica", "Banda elástica"), ("en TRX", "TRX"), ("sobre fitball", "Fitball + mancuernas")], "Pecho", "Aislamiento", ["", "en banco inclinado", "en banco declinado", "a una mano"])
combos(["Cruce de poleas"], [("de alto a bajo", "Polea"), ("de bajo a alto", "Polea"), ("a media altura", "Polea"), ("a una mano", "Polea"), ("tumbado en banco", "Polea")], "Pecho", "Aislamiento")
combos(["Squeeze press"], [MB, ("con disco", "Disco"), ("con kettlebell", "Kettlebell")], "Pecho", P)
combos(["Svend press"], [("con disco", "Disco")], "Pecho", P)
for v in ["", "con manos juntas (diamante)", "con manos abiertas", "con pies elevados", "con manos elevadas (inclinadas)", "con pausa abajo", "con palmada", "con chaleco lastrado", "con disco en la espalda", "con banda elástica", "en TRX", "en anillas", "sobre BOSU", "con manos en balón medicinal", "con manos en fitball", "con pies en fitball", "arqueras", "a una mano", "a una mano asistida", "con déficit (en paralelas bajas)", "con desplazamiento lateral", "spiderman", "con rotación (en T)", "explosivas a cajón", "con caída (depth push-up)", "en pica (pike)", "en pica con pies elevados", "hindú", "con agarre de puños", "sobre los dedos", "con deslizadores", "excéntricas lentas", "isométricas abajo"]:
    add(("Flexiones " + v).strip(), "Pecho, tríceps, hombro anterior", P, "Peso corporal" if not any(k in v for k in ["banda", "TRX", "anillas", "BOSU", "balón", "fitball", "chaleco", "disco", "deslizadores", "cajón"]) else v.split(" ", 1)[-1].capitalize())
combos(["Fondos"], [("en paralelas", "Paralelas"), ("en banco", "Banco"), ("en anillas", "Anillas"), ("en máquina", "Máquina"), ("asistidos en máquina", "Máquina"), ("asistidos con banda", "Banda elástica"), ("en paralelas con lastre", "Paralelas + lastre"), ("en paralelas inclinado hacia delante", "Paralelas"), ("en banco con pies elevados", "Banco"), ("excéntricos en paralelas", "Paralelas")], "Pecho, tríceps", "Empuje vertical descendente")

# ================= EMPUJE VERTICAL =================
G, P = "Hombro, tríceps", "Empuje vertical"
combos(["Press militar"], [BAR, MB, KB, KB2, SM, MAQ, SB, ("con barra de agarre neutro", "Barra Swiss")], G, P, ["", "de pie", "sentado", "medio arrodillado", "arrodillado", "desde detrás de la nuca", "con pausa", "a un brazo", "alterno", "sobre BOSU"])
combos(["Press Arnold"], [MB, KB2], G, P, ["", "de pie", "sentado", "a un brazo"])
combos(["Press Z"], [BAR, MB, KB], G, P)
combos(["Press bottoms-up"], [KB], "Hombro, manguito rotador", P, ["", "de pie", "medio arrodillado", "en banco"])
combos(["Push press"], [BAR, MB, KB, KB2, SB, ("detrás de la nuca", "Barra")], "Potencia, hombro", "Halterofilia")
combos(["Push jerk"], [BAR, MB, KB2], "Potencia de cuerpo completo", "Halterofilia")
combos(["Split jerk"], [BAR, MB, KB], "Potencia de cuerpo completo", "Halterofilia")
combos(["Press en landmine"], [("de pie", "Barra + landmine"), ("medio arrodillado", "Barra + landmine"), ("arrodillado", "Barra + landmine"), ("a dos manos", "Barra + landmine"), ("en split", "Barra + landmine"), ("con rotación", "Barra + landmine"), ("explosivo (punch)", "Barra + landmine"), ("desde sentadilla (thruster)", "Barra + landmine")], "Hombro, pecho superior", "Empuje vertical-inclinado", ["", "a un brazo"])
combos(["Press de hombro"], [("en polea", "Polea"), ("con banda elástica", "Banda elástica"), ("en máquina de palanca", "Máquina")], G, P, ["", "a un brazo", "sentado", "de pie"])
combos(["Thruster"], [BAR, MB, KB, KB2, SB, BM, ("en landmine", "Barra + landmine")], "Cuerpo completo", "Cuerpo completo")
combos(["Pino (handstand)"], [("contra la pared", "Pared"), ("libre", "Peso corporal"), ("con desplazamiento de manos", "Pared")], "Hombro, core", "Isometría")
combos(["Flexiones en pino"], [("contra la pared", "Pared"), ("con déficit", "Paralelas"), ("excéntricas", "Pared"), ("con banda de asistencia", "Banda elástica")], G, P)
combos(["Elevaciones laterales"], [MB, M1, ("en polea", "Polea"), ("en polea a una mano detrás del cuerpo", "Polea"), ("en máquina", "Máquina"), ("con banda elástica", "Banda elástica"), ("con kettlebell", "Kettlebell"), ("con disco", "Disco")], "Hombro lateral", "Aislamiento", ["", "sentado", "inclinado en banco", "tumbado de lado", "parciales", "con pausa arriba", "Y-raise"])
combos(["Elevaciones frontales"], [MB, BAR, ("con disco", "Disco"), ("en polea", "Polea"), ("con banda elástica", "Banda elástica"), ("con kettlebell", "Kettlebell")], "Hombro anterior", "Aislamiento", ["", "alternas", "a una mano", "en banco inclinado"])
combos(["Elevaciones posteriores (pájaros)"], [MB, ("en polea", "Polea"), ("en máquina", "Máquina"), ("con banda elástica", "Banda elástica")], "Hombro posterior", "Aislamiento", ["", "sentado inclinado", "en banco inclinado boca abajo", "a una mano", "de pie inclinado"])
combos(["Remo al mentón"], [BAR, MB, KB, ("en polea", "Polea"), BZ], "Hombro lateral, trapecio", "Tirón vertical", ["", "agarre ancho"])
combos(["Encogimientos"], [BAR, MB, HEX, SM, ("en polea", "Polea"), ("en máquina", "Máquina"), KB2], "Trapecio", "Aislamiento", ["", "por detrás", "con pausa arriba"])
combos(["Paseo con peso por encima de la cabeza (overhead carry)"], [KB, M1, BAR, ("bottoms-up con kettlebell", "Kettlebell")], "Hombro, core", "Acarreo")

# ================= TIRÓN VERTICAL =================
G, P = "Dorsal, bíceps", "Tirón vertical"
for ag in ["agarre prono", "agarre supino", "agarre neutro", "agarre ancho", "agarre estrecho", "agarre mixto", "con toalla", "en anillas", "en cuerda", "con agarres gruesos"]:
    combos([f"Dominada {ag}"], [PC, ("con lastre", "Cinturón de lastre"), ("asistida con banda", "Banda elástica"), ("asistida en máquina", "Máquina")], G, P)
combos(["Dominada"], [("excéntrica", "Barra de dominadas"), ("isométrica arriba", "Barra de dominadas"), ("arquera", "Barra de dominadas"), ("a una mano asistida", "Barra de dominadas"), ("en L", "Barra de dominadas"), ("explosiva (pecho a la barra)", "Barra de dominadas"), ("con pausa a media altura", "Barra de dominadas"), ("de escápulas", "Barra de dominadas"), ("comando", "Barra de dominadas"), ("en saltos (jumping pull-up)", "Barra de dominadas")], G, P)
combos(["Muscle-up"], [("en barra", "Barra de dominadas"), ("en anillas", "Anillas"), ("asistido con banda", "Banda elástica"), ("transición en barra baja", "Barra baja")], "Dorsal, pecho, tríceps", P)
for ag in ["agarre prono ancho", "agarre prono estrecho", "agarre supino", "agarre neutro", "agarre neutro ancho", "con cuerda", "tras nuca"]:
    combos([f"Jalón al pecho {ag}"], [("", "Polea")], G, P, ["", "con pausa", "excéntrico lento"])
combos(["Jalón"], [("unilateral en polea", "Polea"), ("unilateral arrodillado", "Polea"), ("en máquina de palanca", "Máquina"), ("unilateral en máquina de palanca", "Máquina"), ("con banda elástica", "Banda elástica"), ("con brazos rectos (pullover)", "Polea"), ("con brazos rectos con cuerda", "Polea"), ("con brazos rectos a una mano", "Polea"), ("en polea isoinercial", "Polea isoinercial")], G, P)
combos(["Pullover"], [M1, BAR, BZ, ("con kettlebell", "Kettlebell"), ("en máquina", "Máquina"), ("en polea tumbado", "Polea"), ("sobre fitball", "Fitball + mancuerna")], "Dorsal, pecho", P)

# ================= TIRÓN HORIZONTAL =================
G, P = "Espalda media, dorsal", "Tirón horizontal"
combos(["Remo inclinado"], [BAR, MB, KB2, SM, BZ, ("con barra hexagonal", "Barra hexagonal")], G, P, ["agarre prono", "agarre supino", "con pausa en el abdomen", "con apoyo en la frente (sin impulso)"])
combos(["Remo Pendlay"], [BAR, ("con déficit", "Barra")], G, P)
combos(["Remo con mancuerna"], [("a una mano apoyado en banco", "Mancuerna"), ("a una mano sin apoyo (trípode)", "Mancuerna"), ("a una mano en posición de split", "Mancuerna"), ("a una mano con codo abierto", "Mancuerna"), ("Kroc", "Mancuerna"), ("en plancha (renegade)", "Mancuernas"), ("con pecho apoyado en banco inclinado", "Mancuernas"), ("con pecho apoyado alterno", "Mancuernas"), ("sobre fitball", "Fitball + mancuernas")], G, P)
combos(["Remo con kettlebell"], [("a una mano", "Kettlebell"), ("con dos kettlebells", "Kettlebells"), ("en plancha (renegade)", "Kettlebells"), ("gorila", "Kettlebells")], G, P)
combos(["Remo en T"], [("con barra en landmine", "Barra + landmine"), ("con pecho apoyado", "Máquina"), ("a una mano en landmine (Meadows)", "Barra + landmine"), ("con agarre ancho", "Máquina")], G, P)
combos(["Remo sentado en polea"], [("con triángulo", "Polea"), ("con barra agarre ancho", "Polea"), ("con barra agarre supino", "Polea"), ("con cuerda", "Polea"), ("a una mano", "Polea"), ("a una mano con rotación", "Polea"), ("con agarre neutro ancho", "Polea")], G, P, ["", "con pausa", "excéntrico lento"])
combos(["Remo"], [("en máquina de palanca", "Máquina"), ("en máquina con pecho apoyado", "Máquina"), ("unilateral en máquina", "Máquina"), ("con pecho apoyado en multipower", "Multipower"), ("Seal (tumbado en banco alto)", "Barra"), ("Seal con mancuernas", "Mancuernas"), ("Yates (agarre supino)", "Barra"), ("en polea de pie a una mano", "Polea"), ("en polea baja de pie", "Polea"), ("con banda elástica", "Banda elástica"), ("con banda elástica a una mano", "Banda elástica"), ("en polea isoinercial", "Polea isoinercial"), ("en split con polea", "Polea"), ("arrodillado en polea", "Polea")], G, P)
combos(["Remo invertido"], [("en barra", "Barra (rack)"), ("en multipower", "Multipower"), ("en TRX", "TRX"), ("en anillas", "Anillas"), ("con pies elevados", "Barra (rack)"), ("con chaleco lastrado", "Chaleco lastrado"), ("con agarre supino", "Barra (rack)"), ("a una mano en TRX", "TRX"), ("con toalla", "Toalla")], G, P, ["", "con pausa arriba"])
combos(["Face pull"], [("en polea con cuerda", "Polea"), ("con banda elástica", "Banda elástica"), ("en polea sentado", "Polea"), ("en polea tumbado", "Polea"), ("con rotación externa", "Polea"), ("en TRX", "TRX")], "Hombro posterior, manguito", "Tirón horizontal alto")
combos(["Pull-apart"], [("con banda elástica", "Banda elástica"), ("con banda por encima de la cabeza", "Banda elástica"), ("con banda en diagonal", "Banda elástica"), ("con banda con agarre supino", "Banda elástica")], "Hombro posterior, escápula", "Retracción escapular")
combos(["Y-T-W-I"], [("en banco inclinado con mancuernas", "Mancuernas"), ("en el suelo boca abajo", "Peso corporal"), ("sobre fitball", "Fitball"), ("con discos", "Discos"), ("en TRX", "TRX"), ("en polea", "Polea")], "Escápula, trapecio inferior", "Retracción escapular")

# ================= BRAZOS =================
G, P = "Bíceps", "Aislamiento"
combos(["Curl de bíceps"], [BAR, BZ, MB, KB, ("en polea baja", "Polea"), ("en polea alta (doble bíceps)", "Polea"), ("con banda elástica", "Banda elástica"), MAQ, ("con barra gruesa", "Barra gruesa"), ("en TRX", "TRX")], G, P, ["", "de pie", "sentado", "alterno", "a una mano", "con pausa", "excéntrico lento", "21s"])
combos(["Curl"], [("martillo con mancuernas", "Mancuernas"), ("martillo con cuerda en polea", "Polea"), ("martillo cruzado", "Mancuernas"), ("predicador con barra Z", "Barra Z"), ("predicador con mancuerna", "Mancuerna"), ("predicador en máquina", "Máquina"), ("predicador en polea", "Polea"), ("inclinado con mancuernas", "Mancuernas"), ("Bayesian en polea", "Polea"), ("concentrado", "Mancuerna"), ("araña con barra Z", "Barra Z"), ("araña con mancuernas", "Mancuernas"), ("Zottman", "Mancuernas"), ("inverso con barra", "Barra"), ("inverso con barra Z", "Barra Z"), ("Drag", "Barra"), ("con giro (supinación)", "Mancuernas"), ("tumbado en polea", "Polea"), ("en polea con cuerda", "Polea"), ("en banco inclinado boca abajo", "Mancuernas")], "Bíceps, braquial", P)
G = "Tríceps"
combos(["Extensión de tríceps"], [("en polea alta con barra", "Polea"), ("en polea alta con cuerda", "Polea"), ("en polea alta con agarre supino", "Polea"), ("en polea alta a una mano", "Polea"), ("sobre la cabeza en polea con cuerda", "Polea"), ("sobre la cabeza en polea a una mano", "Polea"), ("sobre la cabeza con mancuerna a dos manos", "Mancuerna"), ("sobre la cabeza con mancuerna a una mano", "Mancuerna"), ("sobre la cabeza con barra Z", "Barra Z"), ("sobre la cabeza con kettlebell", "Kettlebell"), ("con banda elástica", "Banda elástica"), ("sobre la cabeza con banda", "Banda elástica"), ("en máquina", "Máquina"), ("cruzada en polea", "Polea"), ("en TRX", "TRX"), ("JM press", "Barra"), ("Tate press", "Mancuernas")], G, P)
combos(["Press francés"], [BZ, BAR, MB, ("en polea", "Polea"), ("con kettlebells", "Kettlebells")], G, P, ["", "en banco inclinado", "en banco declinado", "a la frente", "detrás de la cabeza"])
combos(["Patada de tríceps"], [M1, ("en polea", "Polea"), ("con banda elástica", "Banda elástica")], G, P, ["", "con pausa"])
combos(["Press cerrado"], [BAR, BZ, SM, ("con mancuernas agarre neutro", "Mancuernas"), ("en el suelo", "Barra")], "Tríceps, pecho", "Empuje horizontal")
G = "Antebrazo, agarre"
combos(["Curl de muñeca"], [BAR, M1, ("en polea", "Polea"), ("con barra detrás de la espalda", "Barra")], G, P, ["", "inverso"])
combos(["Rodillo de muñeca (wrist roller)"], [("con disco", "Rodillo + disco")], G, P)
combos(["Pronosupinación"], [("con martillo o mancuerna desequilibrada", "Mancuerna"), ("con banda elástica", "Banda elástica")], G, P)
combos(["Desviación radial y cubital"], [("con martillo", "Martillo"), ("con mancuerna desequilibrada", "Mancuerna")], G, P)
combos(["Colgarse de la barra (dead hang)"], [("", "Barra de dominadas"), ("a una mano", "Barra de dominadas"), ("con toalla", "Toalla"), ("con agarres gruesos", "Agarres gruesos"), ("con lastre", "Cinturón de lastre"), ("activo (escápulas abajo)", "Barra de dominadas")], G, "Isometría")
combos(["Agarre de pinza"], [("con discos", "Discos"), ("con bloque", "Bloque de agarre")], G, "Isometría", ["", "caminando"])
combos(["Sostén de barra pesada (hold)"], [BAR, HEX, ("con barra gruesa", "Barra gruesa")], G, "Isometría")
combos(["Escalada de cuerda"], [("", "Cuerda"), ("sin piernas", "Cuerda"), ("sentado (tirón de cuerda)", "Cuerda")], "Dorsal, agarre", P)
combos(["Gi pull-up (dominada con kimono)"], [("", "Kimono"), ("isométrica", "Kimono"), ("con lastre", "Kimono + lastre")], "Dorsal, agarre", "Tirón vertical")
combos(["Tirón de toalla"], [("en polea", "Polea + toalla"), ("remo con toalla en TRX", "Toalla")], "Agarre, espalda", "Tirón horizontal")

# ================= GEMELOS / TOBILLO / PIE =================
combos(["Elevación de talones"], [("de pie con mancuernas", "Mancuernas"), ("de pie en máquina", "Máquina"), ("de pie en multipower", "Multipower"), ("sentado en máquina", "Máquina"), ("sentado con mancuerna", "Mancuerna"), ("en prensa", "Prensa"), ("tipo burro", "Máquina"), ("en escalón", "Escalón"), ("con barra", "Barra")], "Gemelo, sóleo", "Flexión plantar", ["", "unilateral", "con pausa arriba", "excéntrica lenta", "isométrica", "con rodilla flexionada"])
combos(["Elevación de tibial"], [("contra la pared", "Pared"), ("con banda", "Banda elástica"), ("en máquina", "Máquina"), ("con mancuerna entre los pies", "Mancuerna"), ("en barra tibial", "Barra tibial")], "Tibial anterior", "Aislamiento")
combos(["Tobillo"], [("eversión con banda", "Banda elástica"), ("inversión con banda", "Banda elástica"), ("alfabeto", "Peso corporal"), ("dorsiflexión con carga en rodilla", "Mancuerna")], "Tobillo, peroneos", "Aislamiento")
combos(["Short foot (activación del arco)"], [("sentado", "Peso corporal"), ("de pie", "Peso corporal"), ("a una pierna", "Peso corporal")], "Pie (intrínsecos)", "Aislamiento")
combos(["Equilibrio a una pierna"], [("en suelo", "Peso corporal"), ("ojos cerrados", "Peso corporal"), ("sobre BOSU", "BOSU"), ("sobre almohadilla de espuma", "Superficie inestable"), ("con lanzamiento de balón", "Balón"), ("con perturbaciones de banda", "Banda elástica"), ("con alcance (star excursion)", "Conos")], "Tobillo, equilibrio", "Equilibrio")
combos(["Paseo de puntillas"], [PC, ("con mancuernas", "Mancuernas")], "Gemelo, tobillo", "Acarreo")

# ================= CORE =================
combos(["Plancha frontal"], [PC, ("con lastre", "Disco"), ("con brazos extendidos", "Peso corporal"), ("con elevación de brazo", "Peso corporal"), ("con elevación de pierna", "Peso corporal"), ("con elevación cruzada", "Peso corporal"), ("sobre fitball", "Fitball"), ("con pies en fitball", "Fitball"), ("sobre BOSU", "BOSU"), ("en TRX", "TRX"), ("RKC", "Peso corporal"), ("con toques de hombro", "Peso corporal"), ("con deslizadores", "Deslizadores"), ("con banda (antirrotación)", "Banda elástica"), ("con remo (renegade)", "Mancuernas")], "Core", "Antiextensión")
combos(["Plancha lateral"], [PC, ("con lastre", "Disco"), ("con elevación de pierna", "Peso corporal"), ("con rotación", "Peso corporal"), ("con remo en polea", "Polea"), ("con pies en TRX", "TRX"), ("sobre BOSU", "BOSU"), ("con rodillas apoyadas", "Peso corporal"), ("dinámica (elevación de cadera)", "Peso corporal"), ("con banda en rodillas (clamshell)", "Banda elástica")], "Core, oblicuos", "Antiflexión lateral")
combos(["Rueda abdominal"], [("de rodillas", "Rueda"), ("de pie", "Rueda"), ("en diagonal", "Rueda"), ("con banda de asistencia", "Rueda + banda")], "Core", "Antiextensión")
combos(["Rollout"], [("con barra", "Barra"), ("con fitball", "Fitball"), ("en TRX", "TRX"), ("con deslizadores", "Deslizadores")], "Core", "Antiextensión")
combos(["Dead bug"], [PC, ("con banda", "Banda elástica"), ("con mancuernas", "Mancuernas"), ("con fitball", "Fitball"), ("con kettlebell en press", "Kettlebell"), ("con polea", "Polea")], "Core", "Antiextensión")
combos(["Bird dog"], [PC, ("con lastre", "Tobillera lastrada"), ("con banda", "Banda elástica"), ("con remo", "Mancuerna"), ("sobre banco", "Banco")], "Core", "Antirrotación")
combos(["Hollow"], [("isométrico", "Peso corporal"), ("con balanceo (rocks)", "Peso corporal"), ("con disco", "Disco"), ("con mancuerna", "Mancuerna")], "Core", "Antiextensión")
combos(["Press Pallof"], [("de pie en polea", "Polea"), ("medio arrodillado en polea", "Polea"), ("arrodillado en polea", "Polea"), ("en split en polea", "Polea"), ("con banda elástica", "Banda elástica"), ("caminando lateral", "Polea"), ("con elevación por encima de la cabeza", "Polea"), ("con rotación", "Polea"), ("isométrico", "Polea"), ("sobre BOSU", "Polea"), ("a una pierna", "Polea")], "Core", "Antirrotación")
combos(["Leñador (woodchop)"], [("de alto a bajo en polea", "Polea"), ("de bajo a alto en polea", "Polea"), ("horizontal en polea", "Polea"), ("con banda elástica", "Banda elástica"), ("con balón medicinal", "Balón medicinal"), ("con mancuerna", "Mancuerna"), ("medio arrodillado en polea", "Polea"), ("en polea isoinercial", "Polea isoinercial")], "Core, oblicuos", "Rotación")
combos(["Lift en polea"], [("medio arrodillado", "Polea"), ("arrodillado", "Polea"), ("de pie", "Polea")], "Core", "Rotación")
combos(["Rotación"], [("en landmine (arco)", "Barra + landmine"), ("rusa con disco", "Disco"), ("rusa con balón medicinal", "Balón medicinal"), ("rusa con mancuerna", "Mancuerna"), ("en polea de pie", "Polea"), ("en polea con paso", "Polea"), ("con banda elástica", "Banda elástica"), ("de tronco sobre fitball con mancuerna", "Fitball")], "Core, oblicuos", "Rotación")
combos(["Crunch"], [PC, ("en polea arrodillado", "Polea"), ("en máquina", "Máquina"), ("sobre fitball", "Fitball"), ("con disco", "Disco"), ("inverso", "Peso corporal"), ("inverso en banco inclinado", "Banco"), ("en banco declinado", "Banco"), ("oblicuo", "Peso corporal"), ("oblicuo en polea", "Polea"), ("bicicleta", "Peso corporal"), ("con banda", "Banda elástica")], "Recto abdominal", "Flexión de tronco")
combos(["McGill curl-up"], [PC, ("con pausa", "Peso corporal")], "Core", "Flexión de tronco")
combos(["Elevación de piernas"], [("colgado", "Barra de dominadas"), ("colgado con rodillas", "Barra de dominadas"), ("colgado en L", "Barra de dominadas"), ("colgado hasta la barra (toes to bar)", "Barra de dominadas"), ("en paralelas", "Paralelas"), ("tumbado", "Peso corporal"), ("tumbado con banda", "Banda elástica"), ("colgado con giro", "Barra de dominadas"), ("en espaldera", "Espaldera")], "Core, flexores de cadera", "Flexión de cadera")
combos(["L-sit"], [("en paralelas", "Paralelas"), ("en el suelo", "Peso corporal"), ("en anillas", "Anillas"), ("con rodillas flexionadas", "Paralelas")], "Core, flexores de cadera", "Isometría")
combos(["Flexión de cadera"], [("con banda tumbado", "Banda elástica"), ("en polea de pie", "Polea"), ("sentado con lastre", "Tobillera lastrada"), ("isométrica de pie", "Peso corporal")], "Psoas, flexores de cadera", "Flexión de cadera")
combos(["Mountain climber"], [PC, ("con deslizadores", "Deslizadores"), ("en TRX", "TRX"), ("lento cruzado", "Peso corporal")], "Core, cardio", "Antiextensión")
combos(["Pike"], [("con fitball", "Fitball"), ("en TRX", "TRX"), ("con deslizadores", "Deslizadores")], "Core", "Flexión de cadera")
combos(["Stir the pot"], [("sobre fitball", "Fitball")], "Core", "Antiextensión")
combos(["Dragon flag"], [("", "Banco"), ("negativo", "Banco"), ("con rodillas flexionadas", "Banco")], "Core", "Antiextensión")
combos(["Windshield wiper (limpiaparabrisas)"], [("tumbado", "Peso corporal"), ("colgado", "Barra de dominadas")], "Core, oblicuos", "Rotación")
combos(["Elevación lateral de tronco"], [("en banco de hiperextensiones", "Banco de hiperextensiones"), ("con mancuerna de pie", "Mancuerna")], "Core, cuadrado lumbar, oblicuos", "Antiflexión lateral")
combos(["Paseo del granjero"], [MB, KB2, HEX, ("con agarres gruesos", "Mancuernas + agarres"), ("con kettlebells bottoms-up", "Kettlebells")], "Core, agarre, cuerpo completo", "Acarreo", ["", "pesado corto", "largo"])
combos(["Paseo de maleta"], [M1, KB, ("con barra a una mano", "Barra")], "Core, oblicuos", "Acarreo unilateral")
combos(["Paseo en rack"], [KB2, ("con kettlebell a una mano", "Kettlebell"), ("con sandbag", "Sandbag"), ("Zercher con barra", "Barra")], "Core, cuerpo completo", "Acarreo")
combos(["Paseo mixto"], [("rack + overhead", "Kettlebells"), ("granjero + overhead", "Kettlebells")], "Core, hombro", "Acarreo")
combos(["Turkish get-up"], [KB, M1, ("sin peso", "Peso corporal"), ("parcial (hasta el codo)", "Kettlebell"), ("con sandbag", "Sandbag")], "Cuerpo completo, hombro, core", "Cuerpo completo")
combos(["Windmill"], [KB, M1, ("con kettlebell bajo", "Kettlebell")], "Core, hombro", "Antiflexión lateral")
combos(["Halo"], [KB, ("con disco", "Disco"), ("con mancuerna", "Mancuerna")], "Hombro, core", "Movilidad")
combos(["Bear crawl (gateo del oso)"], [PC, ("con arrastre de trineo", "Trineo"), ("lateral", "Peso corporal"), ("con chaleco", "Chaleco lastrado"), ("isométrico con toques de hombro", "Peso corporal")], "Core, cuerpo completo", "Antiextensión")
combos(["Body saw"], [("con deslizadores", "Deslizadores"), ("en TRX", "TRX")], "Core", "Antiextensión")
combos(["Respiración diafragmática"], [("tumbado (90/90)", "Peso corporal"), ("con globo", "Globo"), ("en cuadrupedia", "Peso corporal")], "Core, diafragma", "Movilidad")

# ================= CUELLO (combate) =================
combos(["Cuello"], [("flexión con arnés", "Arnés de cuello"), ("extensión con arnés", "Arnés de cuello"), ("flexión lateral con arnés", "Arnés de cuello"), ("flexión tumbado con disco", "Disco"), ("extensión tumbado con disco", "Disco"), ("flexión lateral tumbado con disco", "Disco"), ("isométrico con la mano", "Peso corporal"), ("isométrico con banda", "Banda elástica"), ("isométrico contra fitball en pared", "Fitball"), ("en máquina de cuello", "Máquina"), ("puente de lucha frontal", "Peso corporal"), ("puente de lucha posterior", "Peso corporal"), ("rotación con banda", "Banda elástica"), ("retracción (chin tuck)", "Peso corporal")], "Cuello", "Aislamiento")

# ================= MANGUITO / ESCÁPULA (prevención hombro) =================
combos(["Rotación externa de hombro"], [("con banda a 0°", "Banda elástica"), ("con banda a 90° de abducción", "Banda elástica"), ("en polea a 0°", "Polea"), ("en polea a 90°", "Polea"), ("tumbado de lado con mancuerna", "Mancuerna"), ("en banco inclinado con mancuerna", "Mancuerna"), ("isométrica en pared", "Pared"), ("con kettlebell bottoms-up", "Kettlebell")], "Manguito rotador", "Rotación externa")
combos(["Rotación interna de hombro"], [("con banda a 0°", "Banda elástica"), ("con banda a 90°", "Banda elástica"), ("en polea", "Polea"), ("tumbado con mancuerna", "Mancuerna")], "Manguito rotador", "Aislamiento")
combos(["Serrato"], [("push-up plus", "Peso corporal"), ("deslizamiento en pared con rodillo", "Rodillo de espuma"), ("puñetazo con mancuerna tumbado", "Mancuerna"), ("puñetazo en polea", "Polea"), ("wall slide con banda", "Banda elástica")], "Serrato anterior, escápula", "Aislamiento")
combos(["Elevación escapular"], [("en barra (scap pull-up)", "Barra de dominadas"), ("en paralelas (scap dip)", "Paralelas"), ("en polea (depresión)", "Polea")], "Escápula", "Aislamiento")
combos(["Movilidad de hombro"], [("dislocaciones con pica", "Pica"), ("dislocaciones con banda", "Banda elástica"), ("CARs de hombro", "Peso corporal"), ("ángeles en el suelo", "Peso corporal"), ("ángeles en pared", "Pared"), ("estiramiento del durmiente", "Peso corporal")], "Hombro", "Movilidad")

# ================= HALTEROFILIA Y POTENCIA =================
P = "Halterofilia"; G = "Potencia de cuerpo completo"
for b in ["Cargada", "Arrancada"]:
    combos([b], [BAR, M1, MB, KB, SB], G, P, ["de potencia", "colgante", "colgante de potencia", "desde bloques", "desde arriba de la rodilla", "completa (squat)", "a una mano", "muscle"])
combos(["Tirón"], [("de cargada", "Barra"), ("de arrancada", "Barra"), ("alto de cargada", "Barra"), ("alto de arrancada", "Barra"), ("de cargada desde colgante", "Barra"), ("de cargada desde bloques", "Barra")], G, P)
combos(["Clean & jerk"], [BAR, MB], G, P)
combos(["Clean & press"], [BAR, MB, KB, SB], G, P)
combos(["Jump shrug"], [BAR, HEX, MB], "Potencia de piernas", P)
combos(["High pull"], [BAR, MB, KB, ("en polea", "Polea")], G, P)
combos(["Sentadilla de arrancada (overhead squat)"], [BAR, PALO], "Cuádriceps, hombro, core", "Halterofilia")
combos(["Sots press"], [BAR, PALO], "Hombro, core", "Halterofilia")
combos(["Drop snatch"], [BAR], G, P)
combos(["Lanzamiento de sandbag por encima del hombro"], [("", "Sandbag")], G, "Lanzamiento")

# ================= PLIOMETRÍA Y SALTOS =================
P = "Salto vertical"; G = "Potencia de piernas"
combos(["Salto vertical"], [("con contramovimiento (CMJ)", "Peso corporal"), ("sin contramovimiento (squat jump)", "Peso corporal"), ("con brazos", "Peso corporal"), ("a una pierna", "Peso corporal"), ("con mancuernas", "Mancuernas"), ("con chaleco", "Chaleco lastrado"), ("con barra hexagonal", "Barra hexagonal"), ("con banda de asistencia", "Banda elástica"), ("con banda de resistencia", "Banda elástica"), ("desde rodillas", "Peso corporal"), ("tuck jump (rodillas al pecho)", "Peso corporal"), ("split jump", "Peso corporal"), ("en sentadilla sumo", "Peso corporal"), ("continuo", "Peso corporal")], G, P)
combos(["Salto al cajón"], [("pies juntos", "Cajón"), ("a una pierna", "Cajón"), ("desde sentado", "Cajón + banco"), ("desde rodillas", "Cajón"), ("lateral", "Cajón"), ("con contramovimiento alto", "Cajón"), ("con mancuernas", "Cajón + mancuernas"), ("con chaleco", "Cajón + chaleco"), ("con giro de 90°", "Cajón"), ("aterrizaje a una pierna", "Cajón")], G, P)
combos(["Drop jump"], [("desde cajón bajo (20-30 cm)", "Cajón"), ("desde cajón medio (40 cm)", "Cajón"), ("desde cajón alto (60 cm)", "Cajón"), ("a una pierna", "Cajón"), ("con salto horizontal", "Cajón"), ("con salto lateral", "Cajón")], "Potencia reactiva", "Salto reactivo")
combos(["Depth landing (caída y estabilización)"], [("a dos piernas", "Cajón"), ("a una pierna", "Cajón"), ("con giro", "Cajón")], "Control de aterrizaje", "Salto reactivo")
combos(["Salto horizontal"], [("a pies juntos", "Peso corporal"), ("a una pierna", "Peso corporal"), ("con mancuernas", "Mancuernas"), ("con banda de resistencia", "Banda elástica"), ("continuo (triple)", "Peso corporal"), ("con aterrizaje y pausa", "Peso corporal"), ("hacia atrás", "Peso corporal")], "Potencia horizontal", "Salto horizontal")
combos(["Saltos de vallas"], [("a pies juntos", "Vallas"), ("a una pierna", "Vallas"), ("laterales", "Vallas"), ("con rebote corto", "Vallas")], "Potencia reactiva", "Salto reactivo")
combos(["Pogo jumps"], [("a dos piernas", "Peso corporal"), ("a una pierna", "Peso corporal"), ("laterales", "Peso corporal"), ("adelante y atrás", "Peso corporal"), ("con chaleco", "Chaleco lastrado")], "Tobillo / tendón (rigidez reactiva)", "Salto reactivo")
combos(["Skater (salto lateral)"], [("con pausa", "Peso corporal"), ("continuo", "Peso corporal"), ("con banda", "Banda elástica"), ("con mancuernas", "Mancuernas")], "Potencia lateral", "Salto lateral")
combos(["Saltos laterales"], [("sobre línea", "Peso corporal"), ("sobre cajón bajo", "Cajón"), ("a una pierna", "Peso corporal"), ("en zigzag", "Conos")], "Potencia lateral", "Salto lateral")
combos(["Bounding"], [("alterno", "Peso corporal"), ("a una pierna (hops)", "Peso corporal"), ("lateral", "Peso corporal"), ("en cuesta", "Peso corporal")], "Potencia horizontal", "Salto horizontal")
combos(["Salto con giro"], [("de 90°", "Peso corporal"), ("de 180°", "Peso corporal"), ("de 360°", "Peso corporal")], "Potencia de piernas", "Salto vertical")
combos(["Comba"], [("a dos pies", "Comba"), ("alterna", "Comba"), ("a un pie", "Comba"), ("doble salto (double unders)", "Comba"), ("con cuerda lastrada", "Comba lastrada"), ("cruzada", "Comba")], "Cardio, gemelos", "Salto reactivo")
combos(["Flexiones pliométricas"], [("con palmada", "Peso corporal"), ("con manos a cajón", "Cajón"), ("con caída desde cajones", "Cajones"), ("desde rodillas", "Peso corporal"), ("con balón medicinal", "Balón medicinal")], "Potencia de tren superior", "Empuje horizontal")

# ================= LANZAMIENTOS =================
P = "Lanzamiento"
combos(["Lanzamiento de balón medicinal"], [("al pecho de pie", "Balón medicinal"), ("al pecho a una mano", "Balón medicinal"), ("al pecho en split", "Balón medicinal"), ("al pecho desde rodillas", "Balón medicinal"), ("al pecho tumbado", "Balón medicinal"), ("por encima de la cabeza", "Balón medicinal"), ("por encima de la cabeza a una mano", "Balón medicinal"), ("rotacional de pie", "Balón medicinal"), ("rotacional en split", "Balón medicinal"), ("rotacional desde rodillas", "Balón medicinal"), ("rotacional con paso", "Balón medicinal"), ("hacia atrás por encima de la cabeza", "Balón medicinal"), ("entre las piernas hacia delante (scoop)", "Balón medicinal"), ("lateral contra la pared (scoop)", "Balón medicinal"), ("desde sentadilla hacia arriba", "Balón medicinal"), ("con salto hacia arriba", "Balón medicinal"), ("tipo puñetazo", "Balón medicinal"), ("tipo gancho", "Balón medicinal")], "Potencia", P)
combos(["Slam con balón"], [("de frente", "Balón de slam"), ("rotacional", "Balón de slam"), ("lateral", "Balón de slam"), ("a una mano", "Balón de slam"), ("desde rodillas", "Balón de slam")], "Potencia de cuerpo completo", P)
combos(["Lanzamiento de disco o pesa"], [("hacia atrás (shot throw)", "Kettlebell"), ("frontal entre las piernas", "Kettlebell")], "Potencia de cuerpo completo", P)

# ================= VELOCIDAD, AGILIDAD Y TÉCNICA DE CARRERA =================
P = "Sprint"; G = "Velocidad"
combos(["Sprint"], [("10 m", "Conos"), ("20 m", "Conos"), ("30 m", "Conos"), ("40 m", "Conos"), ("lanzado (fly)", "Conos"), ("desde tumbado prono", "Conos"), ("desde tumbado supino", "Conos"), ("desde rodillas", "Conos"), ("desde 3 apoyos", "Conos"), ("con salida reactiva", "Conos"), ("en cuesta", "Cuesta"), ("arrastrando trineo", "Trineo"), ("con resistencia de banda", "Banda elástica"), ("con paracaídas", "Paracaídas"), ("con chaleco", "Chaleco lastrado"), ("hacia atrás", "Conos"), ("con cambio de ritmo", "Conos"), ("en escaleras", "Escaleras")], G, P)
combos(["Técnica de carrera"], [("A-skip", "Peso corporal"), ("B-skip", "Peso corporal"), ("A-march", "Peso corporal"), ("skipping alto", "Peso corporal"), ("talones al glúteo", "Peso corporal"), ("rodillas al pecho con pared", "Pared"), ("carrera con piernas rígidas", "Peso corporal"), ("zancada amplia", "Peso corporal"), ("braceo", "Peso corporal"), ("pogo de tobillo andando", "Peso corporal"), ("skip lateral", "Peso corporal"), ("carioca", "Peso corporal")], "Técnica de carrera", "Carrera")
combos(["Cambio de dirección"], [("505", "Conos"), ("pro-agility (5-10-5)", "Conos"), ("T-test", "Conos"), ("Illinois", "Conos"), ("en Y reactivo", "Conos"), ("45° con frenada", "Conos"), ("90° con frenada", "Conos"), ("180° con frenada", "Conos"), ("en zigzag", "Conos"), ("lanzado (shuffle + sprint)", "Conos"), ("reactivo a estímulo visual", "Conos"), ("reactivo a compañero (espejo)", "Peso corporal")], "Cambio de dirección", "Carrera")
combos(["Desaceleración"], [("frenada en 2 pasos", "Peso corporal"), ("frenada en 3 pasos", "Peso corporal"), ("frenada a una pierna", "Peso corporal"), ("con banda elástica", "Banda elástica"), ("caída al cajón y frenada", "Cajón")], "Desaceleración", "Carrera")
combos(["Escalera de agilidad"], [("pies rápidos dentro-fuera", "Escalera de agilidad"), ("icky shuffle", "Escalera de agilidad"), ("lateral", "Escalera de agilidad"), ("a una pierna", "Escalera de agilidad"), ("cruces", "Escalera de agilidad")], "Coordinación, pies rápidos", "Carrera")
combos(["Shuffle lateral"], [("con frenada", "Conos"), ("con banda en rodillas", "Banda elástica"), ("reactivo", "Conos"), ("en posición de guardia", "Peso corporal")], "Desplazamiento lateral", "Carrera")
combos(["Arrastre de trineo"], [("caminando hacia delante", "Trineo"), ("caminando hacia atrás", "Trineo"), ("lateral", "Trineo"), ("con arnés corriendo", "Trineo"), ("con cuerda (remo)", "Trineo + cuerda"), ("con cuerda (tracción a una mano)", "Trineo + cuerda")], "Cuerpo completo, piernas", "Empuje / arrastre")
combos(["Empuje de trineo"], [("bajo (brazos extendidos)", "Trineo"), ("alto", "Trineo"), ("pesado corto", "Trineo"), ("ligero rápido", "Trineo")], "Cuádriceps, cuerpo completo", "Empuje / arrastre")

# ================= COMBATE (BJJ, BOXEO, LUCHA) =================
P = "Específico de combate"
combos(["Golpe"], [("directo en polea", "Polea"), ("directo con banda elástica", "Banda elástica"), ("gancho en polea", "Polea"), ("uppercut en polea", "Polea"), ("directo con mancuerna ligera", "Mancuerna"), ("en landmine (punch)", "Barra + landmine"), ("al saco con cronómetro", "Saco"), ("explosivo con balón medicinal a la pared", "Balón medicinal"), ("en polea isoinercial", "Polea isoinercial")], "Potencia rotacional, hombro", P)
combos(["Sombra (shadow boxing)"], [("libre", "Peso corporal"), ("con mancuernas ligeras", "Mancuernas"), ("con banda elástica", "Banda elástica")], "Cardio, técnica", P)
combos(["Saco"], [("intervalos 3 min", "Saco"), ("combinaciones explosivas 10 s", "Saco"), ("ground and pound", "Saco de suelo"), ("rodillazos", "Saco")], "Cardio, potencia", P)
combos(["Sprawl"], [("", "Peso corporal"), ("con reacción a estímulo", "Peso corporal"), ("con chaleco", "Chaleco lastrado"), ("con salto", "Peso corporal")], "Cuerpo completo", P)
combos(["Entrada de derribo (shot)"], [("a una pierna", "Peso corporal"), ("a dos piernas", "Peso corporal"), ("con banda de resistencia", "Banda elástica"), ("con dummy", "Muñeco de grappling")], "Potencia de piernas", P)
combos(["Escape de cadera (shrimp)"], [("", "Peso corporal"), ("con banda", "Banda elástica"), ("hacia atrás", "Peso corporal"), ("con kettlebell en el pecho", "Kettlebell")], "Core, cadera", P)
combos(["Puente de upa (bridge and roll)"], [("", "Peso corporal"), ("con disco en el pecho", "Disco")], "Glúteo, cuello, core", P)
combos(["Technical stand-up (levantada técnica)"], [("", "Peso corporal"), ("con kettlebell", "Kettlebell")], "Cuerpo completo", P)
combos(["Granby roll"], [("", "Peso corporal")], "Movilidad, cuello", P)
combos(["Tirón de kimono"], [("remo con kimono en barra", "Kimono"), ("tirón de solapa en polea", "Polea + kimono"), ("isométrico de agarre en kimono", "Kimono")], "Agarre, espalda", P)
combos(["Muñeco de grappling (dummy)"], [("lanzamiento por encima de la cabeza", "Muñeco de grappling"), ("suplex", "Muñeco de grappling"), ("levantamiento al hombro", "Muñeco de grappling"), ("transiciones de guardia", "Muñeco de grappling")], "Potencia de cuerpo completo", P)
combos(["Neumático"], [("volteo (tire flip)", "Neumático"), ("golpe con mazo", "Neumático + mazo")], "Potencia de cuerpo completo", P)
combos(["Mazo (sledgehammer)"], [("golpe alterno", "Mazo"), ("golpe por encima de la cabeza", "Mazo"), ("rotacional", "Mazo")], "Potencia rotacional", P)
combos(["Cuerdas de batalla"], [("ondas alternas", "Cuerdas de batalla"), ("ondas simultáneas", "Cuerdas de batalla"), ("slams", "Cuerdas de batalla"), ("círculos", "Cuerdas de batalla"), ("laterales", "Cuerdas de batalla"), ("con sentadilla", "Cuerdas de batalla"), ("en rodillas", "Cuerdas de batalla")], "Cardio, hombro", "Cíclico")

# ================= STRONGMAN / FUNCIONAL =================
combos(["Levantamiento de piedra (atlas)"], [("al hombro", "Piedra atlas"), ("a plataforma", "Piedra atlas")], "Cadena posterior", "Cuerpo completo")
combos(["Sandbag"], [("al hombro", "Sandbag"), ("cargada", "Sandbag"), ("abrazo (bear hug) caminando", "Sandbag"), ("lanzamiento por encima del hombro", "Sandbag"), ("sentadilla en abrazo", "Sandbag")], "Cuerpo completo", "Cuerpo completo")
combos(["Yoke walk"], [("", "Yoke")], "Cuerpo completo", "Acarreo")
combos(["Paseo del granjero con barras de strongman"], [("", "Barras de granjero")], "Agarre, cuerpo completo", "Acarreo")
combos(["Kettlebell"], [("cargada a una mano", "Kettlebell"), ("cargada doble", "Kettlebells"), ("snatch", "Kettlebell"), ("snatch doble", "Kettlebells"), ("clean & jerk", "Kettlebell"), ("long cycle", "Kettlebell"), ("figura 8", "Kettlebell"), ("pase entre las piernas", "Kettlebell"), ("sotto press", "Kettlebell")], "Potencia de cuerpo completo", "Halterofilia")
combos(["Burpee"], [("", "Peso corporal"), ("con salto al cajón", "Cajón"), ("con flexión", "Peso corporal"), ("lateral sobre barra", "Barra"), ("con dominada", "Barra de dominadas"), ("con chaleco", "Chaleco lastrado")], "Cardio, cuerpo completo", "Cuerpo completo")
combos(["Wall ball"], [("", "Balón medicinal"), ("a una mano", "Balón medicinal")], "Cuerpo completo", "Cuerpo completo")
combos(["Devil press"], [MB, KB2], "Cuerpo completo", "Cuerpo completo")
combos(["Man maker"], [MB], "Cuerpo completo", "Cuerpo completo")

# ================= CALISTENIA / GIMNÁSTICOS =================
combos(["Front lever"], [("tuck", "Barra de dominadas"), ("avanzado tuck", "Barra de dominadas"), ("a una pierna", "Barra de dominadas"), ("completo", "Barra de dominadas"), ("remo", "Barra de dominadas"), ("con banda", "Banda elástica")], "Dorsal, core", "Isometría")
combos(["Back lever"], [("tuck", "Anillas"), ("completo", "Anillas")], "Dorsal, hombro, core", "Isometría")
combos(["Planche"], [("lean (inclinación)", "Peso corporal"), ("tuck", "Paralelas"), ("con banda", "Banda elástica")], "Hombro, core", "Isometría")
combos(["Soporte en anillas"], [("arriba (support hold)", "Anillas"), ("en RTO", "Anillas")], "Hombro, tríceps, core", "Isometría")
combos(["Skin the cat"], [("en anillas", "Anillas"), ("en barra", "Barra de dominadas")], "Hombro, core", "Movilidad")
combos(["Pistol"], [("completa", "Peso corporal"), ("con lastre", "Mancuerna")], "Cuádriceps, glúteo", "Unilateral de rodilla")
combos(["Shrimp squat"], [("asistida", "Peso corporal"), ("completa", "Peso corporal"), ("con lastre", "Mancuerna")], "Cuádriceps", "Unilateral de rodilla")

# ================= MOVILIDAD Y ACTIVACIÓN =================
P = "Movilidad"
combos(["Movilidad de cadera"], [("90/90 con transiciones", "Peso corporal"), ("CARs de cadera", "Peso corporal"), ("estiramiento del flexor de cadera (half kneeling)", "Peso corporal"), ("estiramiento del flexor con banda", "Banda elástica"), ("rana (frog stretch)", "Peso corporal"), ("paloma", "Peso corporal"), ("rotación interna en 90/90", "Peso corporal"), ("aperturas en cuadrupedia", "Peso corporal"), ("sentadilla profunda con apertura de rodillas", "Peso corporal"), ("cosaca lenta", "Peso corporal"), ("estiramiento de aductores (rana dinámica)", "Peso corporal"), ("Jefferson curl con kettlebell", "Kettlebell")], "Cadera", P)
combos(["Movilidad torácica"], [("open book", "Peso corporal"), ("thread the needle", "Peso corporal"), ("extensión sobre rodillo de espuma", "Rodillo de espuma"), ("rotación en cuadrupedia", "Peso corporal"), ("rotación en sedestación con pica", "Pica"), ("gato-camello", "Peso corporal"), ("extensión en banco (pecho al suelo)", "Banco")], "Columna torácica", P)
combos(["Movilidad de tobillo"], [("rodilla a la pared", "Pared"), ("con banda de tracción", "Banda elástica"), ("con carga en rodilla", "Kettlebell"), ("en escalón (estiramiento gemelo)", "Escalón"), ("CARs de tobillo", "Peso corporal")], "Tobillo", P)
combos(["Movilidad de isquios"], [("estiramiento con banda tumbado", "Banda elástica"), ("bisagra con pica", "Pica"), ("excéntrico en rango largo (RDL con déficit)", "Mancuernas"), ("estiramiento dinámico (barridos)", "Peso corporal")], "Isquiosurales", P)
combos(["Estiramiento"], [("del pectoral en pared", "Pared"), ("del dorsal en barra colgado", "Barra de dominadas"), ("del cuádriceps de pie", "Peso corporal"), ("del cuádriceps en sofá (couch stretch)", "Banco"), ("del gemelo en pared", "Pared"), ("del sóleo en pared", "Pared"), ("del glúteo tumbado (figura 4)", "Peso corporal"), ("del aductor en mariposa", "Peso corporal"), ("del cuadrado lumbar", "Peso corporal"), ("del tríceps por encima de la cabeza", "Peso corporal"), ("de muñecas en cuadrupedia", "Peso corporal"), ("del cuello lateral", "Peso corporal")], "Flexibilidad", P)
combos(["Rodillo de espuma"], [("cuádriceps", "Rodillo de espuma"), ("isquios", "Rodillo de espuma"), ("glúteo", "Rodillo de espuma"), ("gemelo", "Rodillo de espuma"), ("dorsal", "Rodillo de espuma"), ("torácica", "Rodillo de espuma"), ("aductores", "Rodillo de espuma"), ("TFL", "Rodillo de espuma"), ("planta del pie con pelota", "Pelota")], "Liberación miofascial", P)
combos(["World's greatest stretch"], [("", "Peso corporal"), ("con rotación torácica", "Peso corporal")], "Cuerpo completo", P)
combos(["Inchworm"], [("", "Peso corporal"), ("con flexión", "Peso corporal")], "Cuerpo completo", P)
combos(["Activación de glúteo"], [("puente con banda", "Banda elástica"), ("caminata lateral con banda", "Banda elástica"), ("patada en cuadrupedia con banda", "Banda elástica")], "Glúteo", "Activación")

# ================= CARDIO / ERGÓMETROS =================
P = "Cíclico"
combos(["Remoergómetro"], [("continuo", "Remoergómetro"), ("intervalos", "Remoergómetro"), ("sprints 10 s", "Remoergómetro")], "Cardio, espalda", P)
combos(["Bicicleta"], [("estática continua", "Bicicleta estática"), ("estática intervalos", "Bicicleta estática"), ("de aire (assault) sprints", "Bicicleta de aire"), ("de aire continua", "Bicicleta de aire"), ("de spinning", "Bicicleta de spinning")], "Cardio, piernas", P)
combos(["SkiErg"], [("continuo", "SkiErg"), ("intervalos", "SkiErg"), ("sprints", "SkiErg")], "Cardio, cuerpo completo", P)
combos(["Cinta"], [("caminar inclinada", "Cinta"), ("carrera continua", "Cinta"), ("intervalos", "Cinta"), ("cinta curva (sin motor) sprints", "Cinta curva")], "Cardio", P)
combos(["Carrera"], [("continua suave (Z2)", "Ninguno"), ("tempo", "Ninguno"), ("intervalos 30-30", "Ninguno"), ("intervalos 15-15", "Ninguno"), ("fartlek", "Ninguno"), ("en cuesta", "Cuesta")], "Cardio", P)
combos(["Escaladora (stair climber)"], [("continua", "Escaladora"), ("intervalos", "Escaladora")], "Cardio, piernas", P)
combos(["Elíptica"], [("continua", "Elíptica"), ("intervalos", "Elíptica")], "Cardio", P)
combos(["Natación"], [("continua", "Piscina"), ("intervalos", "Piscina")], "Cardio", P)
combos(["Jumping jacks"], [("", "Peso corporal"), ("con sentadilla", "Peso corporal")], "Cardio", P)

# ================= POLEA ISOINERCIAL =================
combos(["Isoinercial"], [("sentadilla", "Polea isoinercial"), ("sentadilla unilateral", "Polea isoinercial"), ("peso muerto rumano", "Polea isoinercial"), ("zancada atrás", "Polea isoinercial"), ("curl femoral", "Polea isoinercial"), ("remo", "Polea isoinercial"), ("press de pecho", "Polea isoinercial"), ("chop rotacional", "Polea isoinercial"), ("lift rotacional", "Polea isoinercial"), ("antiflexión lateral", "Polea isoinercial"), ("paso lateral (aductor/abductor)", "Polea isoinercial"), ("cambio de dirección", "Polea isoinercial")], "Polea isoinercial", "Excéntrico")

# ---------- limpieza ----------
PREF = ["Movilidad de cadera", "Movilidad torácica", "Movilidad de tobillo", "Movilidad de isquios", "Movilidad de hombro", "Rodillo de espuma", "Cuello", "Técnica de carrera", "Isoinercial", "Kettlebell", "Muñeco de grappling (dummy)", "Cambio de dirección", "Escalera de agilidad", "Sandbag", "Tobillo", "Serrato", "Elevación escapular", "Activación de glúteo", "Desaceleración", "Saco", "Neumático", "Mazo (sledgehammer)", "Cuerdas de batalla", "Levantamiento de piedra (atlas)", "Tirón de kimono", "Respiración diafragmática"]
for e in OUT:
    for p in PREF:
        if e["nombre"].startswith(p + " ") and e["nombre"] != p:
            item = e["nombre"][len(p) + 1:]
            lab = p.split(" (")[0].lower() if not p.startswith("Muñeco") else "muñeco de grappling"
            e["nombre"] = item[0].upper() + item[1:] + f" ({lab})"
            break
def norm(s):
    s = unicodedata.normalize("NFD", s.lower()); s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]+", " ", s).strip()
existing = json.load(open("existing.json"))
seen = {norm(x) for x in existing}
final = []
for e in OUT:
    e["nombre"] = re.sub(r"\s+", " ", e["nombre"]).strip()
    e["nombre"] = e["nombre"][0].upper() + e["nombre"][1:]
    k = norm(e["nombre"])
    if k in seen: continue
    seen.add(k); final.append(e)
json.dump(final, open("new.json", "w"), ensure_ascii=False)
print(len(OUT), len(final))
