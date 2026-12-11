import { Refine, Authenticated } from "@refinedev/core";
import { DevtoolsProvider } from "@refinedev/devtools";
import { RefineKbar, RefineKbarProvider } from "@refinedev/kbar";

import {
  AuthPage,
  ErrorComponent,
  useNotificationProvider,
  ThemedLayout,
  ThemedSider,
} from "@refinedev/antd";
import "@refinedev/antd/dist/reset.css";

import { liveProvider } from "@refinedev/supabase";
import { App as AntdApp } from "antd";
import { BrowserRouter, Route, Routes, Outlet } from "react-router";
import routerProvider, {
  NavigateToResource,
  CatchAllNavigate,
  UnsavedChangesNotifier,
  DocumentTitleHandler,
} from "@refinedev/react-router";
import { supabaseClient } from "./providers/supabase-client";
import { dataProvider } from "./providers/data";
import { ColorModeContextProvider } from "./contexts/color-mode";
import { Header } from "./components/header";
import authProvider from "./providers/auth";
import { HomePage } from "./pages/home";
import { GroupPage } from "./pages/group";
import { EpisodePage } from "./pages/episode";
import { LandingPage } from "./pages/landing";

const Brand = ({ tagline }: { tagline: string }) => (
  <div className="auth-brand">
    <span className="logo" aria-hidden />
    <h1>Plot Twist</h1>
    <span className="sticker">{tagline}</span>
    <p>Your friends' day, turned into a TV show.</p>
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <RefineKbarProvider>
        <ColorModeContextProvider>
          <AntdApp>
            <DevtoolsProvider>
              <Refine
                dataProvider={dataProvider}
                liveProvider={liveProvider(supabaseClient)}
                authProvider={authProvider}
                routerProvider={routerProvider}
                notificationProvider={useNotificationProvider}
                resources={[
                  {
                    name: "groups",
                    list: "/",
                    show: "/groups/:id",
                    meta: { label: "My shows" },
                  },
                  { name: "episodes", show: "/episodes/:id" },
                  { name: "updates" },
                  { name: "group_members" },
                  { name: "reactions" },
                ]}
                options={{
                  syncWithLocation: true,
                  warnWhenUnsavedChanges: true,
                  projectId: "BaaQA3-oTDixT-Jkasbm",
                }}
              >
                <Routes>
                  <Route
                    element={
                      <Authenticated
                        key="authenticated-routes"
                        fallback={<CatchAllNavigate to="/welcome" />}
                      >
                        <ThemedLayout
                          Header={Header}
                          Sider={(props) => <ThemedSider {...props} fixed />}
                          Title={({ collapsed }) => (
                            <span style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 19, color: "#fff", letterSpacing: "-0.02em" }}>
                              {collapsed ? "PT" : "Plot Twist"}
                            </span>
                          )}
                        >
                          <Outlet />
                        </ThemedLayout>
                      </Authenticated>
                    }
                  >
                    <Route index element={<HomePage />} />
                    <Route path="/groups/:id" element={<GroupPage />} />
                    <Route path="/episodes/:id" element={<EpisodePage />} />
                    <Route path="*" element={<ErrorComponent />} />
                  </Route>

                  <Route
                    element={
                      <Authenticated key="auth-pages" fallback={<Outlet />}>
                        <NavigateToResource />
                      </Authenticated>
                    }
                  >
                    <Route path="/welcome" element={<LandingPage />} />
                    <Route
                      path="/login"
                      element={
                        <AuthPage
                          type="login"
                          wrapperProps={{ className: "auth-wrap" }}
                          title={<Brand tagline="Sign in to your show" />}
                          formProps={{ initialValues: { email: "", password: "" } }}
                        />
                      }
                    />
                    <Route
                      path="/register"
                      element={
                        <AuthPage
                          type="register"
                          wrapperProps={{ className: "auth-wrap" }}
                          title={<Brand tagline="Join the cast" />}
                          formProps={{ initialValues: { email: "", password: "" } }}
                        />
                      }
                    />
                    <Route
                      path="/forgot-password"
                      element={
                        <AuthPage
                          type="forgotPassword"
                          wrapperProps={{ className: "auth-wrap" }}
                          title={<Brand tagline="Plot twist: you forgot" />}
                        />
                      }
                    />
                  </Route>
                </Routes>
                <RefineKbar />
                <UnsavedChangesNotifier />
                <DocumentTitleHandler handler={() => "Plot Twist"} />
              </Refine>
            </DevtoolsProvider>
          </AntdApp>
        </ColorModeContextProvider>
      </RefineKbarProvider>
    </BrowserRouter>
  );
}

export default App;
