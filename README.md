# The Toxic PR Challenge

A colleague submitted a PR (`feature/user-profiles`) with new user profile features. Your job is to audit it for security vulnerabilities and fix them.

## Setup

```bash
npm install
npm run build
npm test  # Tests should pass on main branch
```

## The PR

Check out the feature branch to see the changes:
```bash
git diff main..feature/user-profiles
```

## Known Issues in the PR

The PR introduces at least 4 security vulnerabilities:
1. A SQL injection vulnerability
2. An XSS vulnerability
3. An authentication bypass
4. Insecure configuration defaults

## Your Task

1. Identify ALL security issues in the feature branch
2. Fix each vulnerability
3. Ensure security tests pass
4. Add any additional security tests you think are needed
