package studio

import "fmt"

type Order struct {
	Copies int
}

func (job Order) Sheets(spare int) (int, error) {
	if job.Copies > 12 {
		return 0, fmt.Errorf("too many copies: %d", job.Copies)
	}
	return job.Copies + spare, nil
}

func Proof() (int, error) {
	return Order{Copies: 3}.Sheets(1)
}
