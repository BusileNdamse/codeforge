def hop():
    move()
    turn_left()

def twice():
    hop()
    hop()

for i in range(2):
    twice()
if path_clear():
    hop()
while path_clear():
    twice()
