# Inventory API

An API that warehouse staff use to manage the warehouse inventory.

## Language

### Access

**Employee**:
A member of the warehouse staff who has credentials to use the API. All Employees have the same rights.
_Avoid_: User, account, worker, staff member

**Username**:
The unique name an Employee signs in with. Letter case does not matter.
_Avoid_: Login, handle, email

**Session**:
A period during which an Employee is signed in. It starts at sign-in and ends at sign-out or seven days later, whichever comes first.
_Avoid_: Login, token
