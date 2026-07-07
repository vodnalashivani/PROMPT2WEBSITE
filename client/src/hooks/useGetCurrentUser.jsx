import axios from "axios";
import React from "react";
import { useEffect } from "react";
import { serverUrl } from "../App";
import { useDispatch } from "react-redux";
import { setUserData } from "../redux/userSlice";

function useGetCurrentUser() {
  const dispatch = useDispatch();
  useEffect(() => {
    const getCurrentUser = async () => {
      try {
        const result = await axios.get(`${serverUrl}/api/user/me`, {
          withCredentials: true,
          validateStatus: () => true, // Don't throw on any status code (200, 401, 404, etc.)
        });
        // Only dispatch if we got a 200 response with user data
        if (result.status === 200 && result.data.data) {
          dispatch(setUserData(result.data.data));
        }
        // For 401, just silently do nothing - user is not authenticated
      } catch (error) {
        // Network error or other issues - silently ignore
      }
    };
    getCurrentUser();
  }, [dispatch]);
}

export default useGetCurrentUser;
