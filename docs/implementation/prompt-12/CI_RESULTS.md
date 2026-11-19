# CI

Parent PR #12 head `ae3c5eb85bf37f15e4061d71cd464cd06e441f6c` has two successful `verify` jobs: 132141325779 and 132141272151.

Parent code commit `241c9185e5942019cd21511ee68f35ac54b4d683` has two successful `verify` jobs: 132139738841 and 132139660034.

This prompt's own head is not those commits. Its CI is recorded after the verify job for the final head finishes. Until that job is read, this head is not called green.
