n = int(input())
soma1 = (n * (n + 1)) // 2
valores = list(map(int, input().split()))
soma2 = sum(valores)
print(soma1 - soma2)
