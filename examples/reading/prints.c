#define MAX_COPIES 12

struct order {
    int copies;
};

int sheets(struct order job, int spare) {
    if (job.copies > MAX_COPIES)
        return 0;
    return job.copies + spare;
}

int proof(void) {
    struct order fan = { 3 };
    return sheets(fan, 1);
}
