-- As accounts-test.sql, but with 0002 and 0003 there first. Use a fresh domt_test.
\set QUIET on
\ir comeback-test.sql
\ir accounts-checks.sql
\echo Accounts passed after 0002 and 0003.
