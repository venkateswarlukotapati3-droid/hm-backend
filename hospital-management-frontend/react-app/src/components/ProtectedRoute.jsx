import React from 'react'
import { Route, Redirect } from 'react-router-dom'
import Cookies from 'js-cookie'

/**
 * ProtectedRoute Component (NxtWave Authentication Guard)
 * --------------------------------------------------------
 * 1. Checks if jwt_token exists in Cookies.
 * 2. Redirects to /login if token is missing, otherwise renders Route.
 */
const ProtectedRoute = (props) => {
  const token = Cookies.get('jwt_token')
  if (token === undefined) {
    return <Redirect to="/login" />
  }
  return <Route {...props} />
}

export default ProtectedRoute
