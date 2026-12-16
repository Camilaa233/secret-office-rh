# Desenho do teclado ABNT2, usado na textura e na malha. Cada tecla = (x, y, largura, altura, texto), em unidades de tecla, y de cima para baixo.
def _linha(y, x, itens, h=1):
    r = []
    for t in itens:
        t, w = t if isinstance(t, tuple) else (t, 1)
        if t is not None: r.append((x, y, w, h, t))
        x += w
    return r
def teclado(numerico=True):
    T = _linha(0, 0, ['Esc', (None, .5), 'F1', 'F2', 'F3', 'F4', (None, .25), 'F5', 'F6', 'F7', 'F8', (None, .25), 'F9', 'F10', 'F11', 'F12'], .8)
    T += _linha(1, 0, ["'", *'1234567890', '-', '=', ('<-', 2)]) + _linha(2, 0, [('Tab', 1.5), *'QWERTYUIOP', '´', '[', ('Enter', 1.5)]) + _linha(3, 0, [('Caps', 1.75), *'ASDFGHJKL', 'Ç', '~', ']', ('', 1.25)])
    T += _linha(4, 0, [('Shift', 1.25), '\\', *'ZXCVBNM', ',', '.', ';', '/', ('Shift', 1.75)]) + _linha(5, 0, [('Ctrl', 1.25), ('Win', 1.25), ('Alt', 1.25), ('', 6.25), ('AltGr', 1.25), ('Fn', 1.25), ('Ctrl', 2.5)])
    if numerico:
        X = 15.3; T += _linha(1, X, ['Ins', 'Home', 'PgU']) + _linha(2, X, ['Del', 'End', 'PgD']) + _linha(4, X + 1, ['^']) + _linha(5, X, ['<', 'v', '>'])
        X = 18.6; T += _linha(1, X, ['Num', '/', '*', '-']) + _linha(2, X, ['7', '8', '9']) + _linha(3, X, ['4', '5', '6']) + _linha(4, X, ['1', '2', '3']) + _linha(5, X, [('0', 2), ',']) + [(X + 3, 2, 1, 2, '+'), (X + 3, 4, 1, 2, '')]
    return T, (22.6 if numerico else 15)
