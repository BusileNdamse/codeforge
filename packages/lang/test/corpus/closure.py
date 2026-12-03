def outer(x):
    def inner(y):
        return x + y
    return inner(3)
emit(outer(8))
