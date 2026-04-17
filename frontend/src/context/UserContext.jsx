import { createContext, useEffect, useState, useCallback } from "react";
import axios from "axios";

export const UserDataContext = createContext(null);

function UserContextProvider({ children }) {
  const envServer = import.meta.env.VITE_SERVER_URL;
  let serverUrl = envServer || "http://localhost:8000";

  if (serverUrl.startsWith(":")) {
    serverUrl = `http://localhost${serverUrl}`;
  } else if (/^localhost[:\/]/i.test(serverUrl)) {
    serverUrl = `http://${serverUrl}`;
  } else if (!/^https?:\/\//i.test(serverUrl)) {
    serverUrl = `http://${serverUrl}`;
  }

  const [userData, setUserData] = useState(null);
  const [backendReachable, setBackendReachable] = useState(true);
  const [selectedImage, setSelectedImage] = useState(null);
  const [frontendImage, setFrontendImage] = useState(null);
  const [backendImage, setBackendImage] = useState(null);

  axios.defaults.withCredentials = true;

  const fetchUser = useCallback(async () => {
    try {
      const res = await axios.get(
        `${serverUrl}/api/user/current_user`,
        { withCredentials: true }
      );

      const user = res.data.user;

      setUserData(user);
      setBackendReachable(true);

      if (user?.assistantImage) {
        setSelectedImage(user.assistantImage);
        setFrontendImage(user.assistantImage);
        setBackendImage(user.assistantImage);
      }
    } catch (err) {
      setUserData(null);

      const isNetwork =
        err?.message === "Network Error" ||
        err?.code === "ECONNREFUSED" ||
        err?.code === "ERR_NETWORK";

      if (isNetwork) setBackendReachable(false);
    }
  }, [serverUrl]);

  const updateAssistantName = async (name) => {
    try {
      const formData = new FormData();
      formData.append("assistantName", name);

      if (selectedImage && !selectedImage.startsWith("http")) {
        const blob = await fetch(selectedImage).then((res) => res.blob());
        formData.append("assistantImage", blob, "assistant.png");
      }

      const res = await axios.put(
        `${serverUrl}/api/user/update-assistant`,
        formData,
        {
          withCredentials: true,
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      const updatedUser = res.data.user;

      setUserData((prev) => ({
        ...prev,
        ...updatedUser,
        assistantName: name,
      }));

      if (updatedUser?.assistantImage) {
        setSelectedImage(updatedUser.assistantImage);
        setFrontendImage(updatedUser.assistantImage);
        setBackendImage(updatedUser.assistantImage);
      }

      return updatedUser;
    } catch (err) {
      throw err;
    }
  };

  const logout = async () => {
    try {
      await axios.post(
        `${serverUrl}/api/auth/logout`,
        {},
        { withCredentials: true }
      );

      setUserData(null);
      setSelectedImage(null);
      setFrontendImage(null);
      setBackendImage(null);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const value = {
    serverUrl,
    userData,
    setUserData,
    backendReachable,
    selectedImage,
    setSelectedImage,
    frontendImage,
    setFrontendImage,
    backendImage,
    setBackendImage,
    updateAssistantName,
    logout,
  };

  return (
    <UserDataContext.Provider value={value}>
      {children}
    </UserDataContext.Provider>
  );
}

export default UserContextProvider;