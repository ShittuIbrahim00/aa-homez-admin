import { NextApiRequest, NextApiResponse } from "next";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    const { id } = req.query;
    // Get token from request headers first, then from cookies
    const token =
      req.headers["guard-token"] ||
      req.cookies["guard-token"] ||
      global.guardToken;

    if (!token) {
      return res.status(401).json({
        status: false,
        message: "Authentication token missing",
        data: null,
      });
    }

    console.log("Token:", token);
    const response = await fetch(
      `https://api.aahomez.com/api/v1/agency/schedule/${id}`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
          "guard-token": token as string,
        },
      }
    );

    console.log("Response status:", response.status);

    if (!response.ok) {
      const errorData = await response.text();
      console.error("Error fetching data:", errorData);
      return res.status(response.status).json({
        status: false,
        message:
          response.status === 404
            ? "Resource not found"
            : "Failed to fetch data",
        data: null,
      });
    }

    const data = await response.json();
    return res.status(200).json(data);
  } catch (error) {
    console.error("Fetch error:", error);
    return res.status(500).json({
      status: false,
      message: "Internal server error",
      data: null,
    });
  }
}
