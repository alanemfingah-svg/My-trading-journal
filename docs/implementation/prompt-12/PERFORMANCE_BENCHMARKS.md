# Performance

`src/analytics/analytics.test.ts` prints timings for 100, 1,000, 10,000, and 50,000 synthetic trades. On this virtual machine the 50,000-row pass needed more than the default five-second test budget, so that one test allows 60 seconds. The assertion does not set a pass threshold. GitHub-hosted runners on the previous prompt were faster than this machine. The extra lookup labels are loaded from the small dimension tables, not by joining them into the 50,000-row scan.
