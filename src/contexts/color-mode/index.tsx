import {
  type PropsWithChildren,
  createContext,
  useEffect,
  useState,
} from "react";
import { ConfigProvider, theme } from "antd";

type ColorModeContextType = {
  mode: string;
  setMode: (mode: string) => void;
};

export const ColorModeContext = createContext<ColorModeContextType>(
  {} as ColorModeContextType
);

export const ColorModeContextProvider: React.FC<PropsWithChildren> = ({
  children,
}) => {
  const colorModeFromLocalStorage = localStorage.getItem("colorMode");
  const isSystemPreferenceDark = window?.matchMedia(
    "(prefers-color-scheme: dark)"
  ).matches;

  const systemPreference = isSystemPreferenceDark ? "dark" : "light";
  const [mode, setMode] = useState(
    colorModeFromLocalStorage || systemPreference
  );

  useEffect(() => {
    window.localStorage.setItem("colorMode", mode);
    document.documentElement.dataset.mode = mode;
  }, [mode]);

  const setColorMode = () => {
    if (mode === "light") {
      setMode("dark");
    } else {
      setMode("light");
    }
  };

  const { darkAlgorithm, defaultAlgorithm } = theme;

  return (
    <ColorModeContext.Provider
      value={{
        setMode: setColorMode,
        mode,
      }}
    >
      <ConfigProvider
        theme={{
          algorithm: mode === "light" ? defaultAlgorithm : darkAlgorithm,
          token: {
            colorPrimary: "#cfe6b4",
            colorInfo: "#4d8472",
            colorSuccess: "#1FBF8F",
            colorWarning: "#FFB400",
            colorError: "#E5484D",
            colorLink: "#4d8472",
            borderRadius: 16,
            lineWidth: 1,
            controlHeight: 44,
            fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
            colorBgLayout: mode === "light" ? "#EEF1FA" : "#1f4439",
            colorBgContainer: mode === "light" ? "#FFFFFF" : "#285246",
            colorBgElevated: mode === "light" ? "#FFFFFF" : "#0F5A49",
            colorText: mode === "light" ? "#1f463b" : "#eef1fa",
            colorBorder: mode === "light" ? "#D9E0EE" : "#3b6b5c",
          },
          components: {
            Button: { primaryColor: "#1f463b", fontWeight: 700 },
            Switch: { handleBg: "#ffffff" },
          },
        }}
      >
        {children}
      </ConfigProvider>
    </ColorModeContext.Provider>
  );
};
