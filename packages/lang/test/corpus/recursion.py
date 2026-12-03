def total(n):
    if n:
        return n + total(n - 1)
    return 0
emit(total(4))
