def sheets(copies: int, spare: int = 1) -> int:
    if copies > 12:
        raise ValueError(f"Too many copies: {copies}")
    return copies + spare


for copies in (3, 12, 13):
    try:
        print(f"用纸 / sheets = {sheets(copies)}")
    except ValueError as error:
        print(f"[!] {error}")
