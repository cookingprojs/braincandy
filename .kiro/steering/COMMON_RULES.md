---
inclusion: always
---
# Common Rules & Coding Standards

## Always Follow These Rules

### Code Quality
1. **Write clean, readable code** - No spaghetti code
2. **Use meaningful names** - Functions, variables, files should describe their purpose
3. **Comment complex logic** - Explain why, not what
4. **DRY principle** - Don't repeat yourself
5. **KISS principle** - Keep it simple, stupid

### Project Structure
1. **Modular design** - Break code into reusable components
2. **Separation of concerns** - Different parts handle different responsibilities
3. **Configuration in one place** - Environment variables, constants
4. **Consistent folder structure** - Follow framework conventions

### Version Control
1. **Small, focused commits** - One change per commit
2. **Clear commit messages** - "Add user auth" not "Fixed stuff"
3. **Push frequently** - Don't lose work
4. **Branch for features** - Use `feature/branch-name` format

### Documentation
1. **Update README** - How to run, install, use
2. **API documentation** - Endpoints, parameters, responses
3. **Architecture notes** - How the system is designed
4. **Learnings log** - What we learned, what worked, what didn't

### Development Workflow
1. **Plan first** - Use specs and steering
2. **Test as we go** - Verify each piece works
3. **Review changes** - Double-check before committing
4. **Document decisions** - Why we chose certain approaches

### Code Style
1. **Consistent formatting** - Use Prettier or similar
2. **TypeScript over JavaScript** - Type safety catches bugs early
3. **Modern syntax** - Use ES6+ features
4. **Error handling** - Always handle potential errors

### Testing Requirements
1. **Unit tests** - Test individual functions
2. **Integration tests** - Test component interactions
3. **End-to-end tests** - Test full user flows
4. **Manual testing** - Always verify manually before deployment

### Deployment Standards
1. **Environment variables** - Never hardcode secrets
2. **Staging before production** - Test deployment process
3. **Rollback plan** - Know how to revert if needed
4. **Monitoring** - Log errors and track usage

## Special Rules for Kiroween 2026

1. **Document Kiro usage** - Record how we used specs, hooks, steering
2. **Show architecture** - Make the design clear for judges
3. **Demo video** - Prepare to record 3-minute demo
4. **Submission checklist** - Verify all requirements before submitting

## How We Use Kiro Features

### Specs
- Write before implementation
- Include requirements, design, acceptance criteria
- Reference in steering documents

### Steering
- Project conventions and rules
- Architecture guidelines
- Decision records

### Hooks
- Auto-format on save
- Auto-run tests
- Linting checks
- Build verification

## Rule Updates
- This document is living
- Update when we learn better approaches
- Document rule changes and why
