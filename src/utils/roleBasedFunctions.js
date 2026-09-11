// src/utils/roleBasedFunctions.js

export const isAdmin = (user) => {
  return user && user.role === 'Admin';
};

export const isOperator = (user) => {
  return user && user.role === 'Operator';
};

export const isRider = (user) => {
  return user && user.role === 'Rider';
};
