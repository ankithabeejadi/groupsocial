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
            colorPrimary: "#A3E04A",
            colorInfo: "#0A6B55",
            colorSuccess: "#1FBF8F",
            colorWarning: "#FFB400",
            colorError: "#E5484D",
            colorLink: "#0A6B55",
            borderRadius: 16,
            lineWidth: 1,
            controlHeight: 44,
            fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
            colorBgLayout: mode === "light" ? "#EEF1FA" : "#06382E",
            colorBgContainer: mode === "light" ? "#FFFFFF" : "#0B4A3C",
            colorBgElevated: mode === "light" ? "#FFFFFF" : "#0F5A49",
            colorText: mode === "light" ? "#003B30" : "#EAF7F0",
            colorBorder: mode === "light" ? "#D9E0EE" : "#1C6A58",
          },
          components: {
            Button: { primaryColor: "#003B30", fontWeight: 700 },
            Switch: { handleBg: "#ffffff" },
          },
        }}
      >
        {children}
      </ConfigProvider>
    </ColorModeContext.Provider>
  );
};
