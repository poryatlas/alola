struct Order {
    copies: u32,
}

impl Order {
    fn sheets(&self, spare: u32) -> Option<u32> {
        if self.copies > 12 {
            return None;
        }
        self.copies.checked_add(spare)
    }
}

fn main() {
    let job = Order { copies: 3 };
    if let Some(total) = job.sheets(1) {
        println!("用纸 / sheets = {total}");
    }
}
