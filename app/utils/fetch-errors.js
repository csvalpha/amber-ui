// Status checks for responses of the fetch service.

export function isInvalidResponse(response) {
  return response.status === 422;
}

export function isNotFoundResponse(response) {
  return response.status === 404;
}
