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
            colorPrimary: "#ffc9a3",
            colorInfo: "#5766a0",
            colorSuccess: "#1FBF8F",
            colorWarning: "#FFB400",
            colorError: "#E5484D",
            colorLink: "#5766a0",
            borderRadius: 16,
            lineWidth: 1,
            controlHeight: 44,
            fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
            colorBgLayout: mode === "light" ? "#EEF1FA" : "#2a3358",
            colorBgContainer: mode === "light" ? "#FFFFFF" : "#343f6b",
            colorBgElevated: mode === "light" ? "#FFFFFF" : "#0F5A49",
            colorText: mode === "light" ? "#2a3558" : "#eef1fa",
            colorBorder: mode === "light" ? "#D9E0EE" : "#4a5890",
          },
          components: {
            Button: { primaryColor: "#2a3558", fontWeight: 700 },
            Switch: { handleBg: "#ffffff" },
          },
        }}
      >
        {children}
      </ConfigProvider>
    </ColorModeContext.Provider>
  );
};
