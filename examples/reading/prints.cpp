#define MAX_COPIES 12

namespace studio {
struct Order {
    unsigned copies;

    unsigned sheets(unsigned spare) const {
        if (copies > MAX_COPIES) {
            return 0;
        }
        return copies + spare;
    }
};

unsigned proof(const Order& job) {
    return job.sheets(1);
}
} // namespace studio
