# API Documentation

Base URL: `http://localhost:5000/api/v1`

## Auth Routes
- `POST /auth/register`
  - Body: `FullName`, `EmailAddress`, `Password`, `PhoneNumber`, `AccountRole` (Admin/Customer)
  - Returns: JWT Token and user data.
- `POST /auth/login`
  - Body: `EmailAddress`, `Password`
  - Returns: JWT Token and user data.
- `GET /auth/me`
  - Headers: `Authorization: Bearer <token>`
  - Returns: Current user profile.

## Tours Routes
- `GET /tours`
  - Query Params: `page`, `limit`, `search`, `sort` (`price_asc`, `price_desc`, `duration_desc`), `destinationId`
  - Returns: Paginated list of tours.
- `GET /tours/:id`
  - Returns: Specific tour details.
- `POST /tours` (Admin Only)
  - Body: `DestinationID`, `TourTitle`, `DurationInDays`, `PricePerPerson`, `MaxCapacity`
- `PUT /tours/:id` (Admin Only)
- `DELETE /tours/:id` (Admin Only)

## Destinations Routes
- `GET /destinations`
  - Query Params: `page`, `limit`, `search`
  - Returns: Paginated list of destinations.
- `GET /destinations/:id`
- `POST /destinations` (Admin Only)
  - Body: `CityName`, `Country`, `Description`, `BestTimeToVisit`, `ClimateType`
- `PUT /destinations/:id` (Admin Only)
- `DELETE /destinations/:id` (Admin Only)

## Bookings Routes
- `GET /bookings`
  - Returns: All bookings (Admin sees all, Customer sees their own).
- `POST /bookings`
  - Body: `TourID`, `TravelDate`, `NumberOfPeople`
- `PUT /bookings/:id/status` (Admin Only)
  - Body: `BookingStatus` ('Confirmed', 'Pending', 'Cancelled')

## Payments Routes
- `GET /payments`
  - Returns: Payments list.
- `POST /payments`
  - Body: `BookingID`, `PaymentAmount`, `PaymentMethod`

## Reviews Routes
- `GET /tours/:tourId/reviews`
  - Returns: Reviews for a specific tour.
- `POST /reviews`
  - Body: `TourID`, `StarRating`, `ReviewComment`
- `DELETE /reviews/:id` (Admin or Author Only)
