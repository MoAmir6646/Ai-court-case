const apiResponse = (res, statusCode, message, data = null, meta = null) => {
  const response = {
    success: statusCode < 400,
    message
  };

  if (data !== null) response.data = data;
  if (meta !== null) response.meta = meta;

  res.status(statusCode).json(response);
};

module.exports = apiResponse;
