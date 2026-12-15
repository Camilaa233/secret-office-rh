# Ficha de cada pessoa do RH: formato do corpo e do rosto, cores, cabelo e uniforme, conforme a referência individual.
BASE = dict(orelhaN=(.92, 40, 11), masc=0, aberta=0, pele='#f0ad7c', rubor='#ee7a52', labio='#d4584a', iris='#6b3d22', sobr='#3d2417', larg=.94, mand=.97, queixo=.003, olho=1.50, canto=.05, nariz=(1, 1, 1), boca=1.14, abre=.024, orelha=(.45, .62, .62),
            ombro=.125, cintura=1, quadril=1, busto=1, perna=1, altura=1, grossura_sobr=1.25, cilios=1, oculos=None, brinco=None, cabelo=None, barba=None, roupa='inteiro', manga='dobrada', sapato='salto', relogio=False, pulseira=False, camisa='#f8e9d2')
P = {
    'camila': dict(cabelo='ondas', oculos='gatinho', brinco='argola', pulseira=True),
    'marcia': dict(cabelo='ondas_medias', pele='#f3b386', sobr='#4f2916', brinco='argolinha', roupa='cinto', abre=.024, busto=1.05),
    'debora': dict(cabelo='liso_mel', pele='#eda878', oculos='gatinho', brinco='argolinha', roupa='cintura', manga='curta', lenco=True, labio='#cf5344', larg=.95),
    'samyra': dict(cabelo='cachos', pele='#e9a170', oculos='redondo', brinco='argola', roupa='cintura', manga='polo', labio='#c9503f', quadril=1.13, cintura=1.06, busto=1.1, perna=1.06, altura=.94, larg=.97),
    'werica': dict(cabelo='liso_preto', pele='#eeab7c', sobr='#2a1a13', brinco='argola_grande', abre=.022, canto=.10, larg=.92, labio='#cf4a3e'),
    'diego': dict(masc=1, pele='#df9a66', rubor='#dd7448', labio='#c4644c', sobr='#2e1c13', orelhaN=(1.10, 46, 11.5), cabelo=None, barba='cheia', sapato='bota', relogio=True, cilios=0, grossura_sobr=1.75, ombro=.184, larg=1.0, mand=1.16, queixo=.008, nariz=(1.45, 1.15, 1.2), boca=1.26, abre=.030, orelha=(.75, .88, .88), altura=1.04, olho=1.36, canto=0),
    'joao': dict(masc=.6, pele='#eba775', rubor='#ea7d50', labio='#cb6650', sobr='#321c12', orelhaN=(1.08, 48, 8.5), cabelo='topete', barba='bigode', sapato='bota', cilios=0, grossura_sobr=1.75, ombro=.160, larg=.93, mand=1.03, queixo=.007, nariz=(1.3, 1.2, 1.2), boca=1.20, abre=.026, orelha=(.8, .9, .9), altura=1.03, olho=1.42, canto=0),
}
def ficha(q): return {**BASE, 'lenco': False, **P[q]}
