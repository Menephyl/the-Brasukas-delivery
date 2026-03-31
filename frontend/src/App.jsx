import { Route, Switch } from "wouter";
import { AuthProvider } from "./context/AuthContext";
import { StoreProvider } from "./store-panel/context/StoreContext";
import { DevModalProvider } from "./context/DevModalProvider";
import ErrorBoundary from "./components/ErrorBoundary";
import RequireStoreOwner from "./store-panel/RequireStoreOwner";
import RequireAdmin from "./components/RequireAdmin";
import Home from "./pages/Home";
import AdminApprovals from "./pages/AdminApprovals";
import StoreDetails from "./pages/StoreDetails";
import Restaurants from "./pages/Restaurants";
import Markets from "./pages/Markets";
import Desserts from "./pages/Desserts";
import Pharmacies from "./pages/Pharmacies";
import Drinks from "./pages/Drinks";
import MyOrders from "./pages/MyOrders";
import OrderDetails from "./pages/OrderDetails";
import Profile from "./pages/Profile";
import StoreDashboard from "./store-panel/pages/Dashboard";
import StoreManager from "./store-panel/pages/StoreManager";
import StoreSettings from "./store-panel/pages/StoreSettings";
import OrdersKanban from "./store-panel/pages/OrdersKanban";
import PDV from "./store-panel/pages/PDV";
import Financeiro from "./store-panel/pages/Financeiro";
import ResetPassword from "./pages/ResetPassword";
import EntregadorPage from "./pages/EntregadorPage";

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <DevModalProvider>
        <StoreProvider>
        <Switch>
        <Route path="/" component={Home} />
        <Route path="/restaurantes" component={Restaurants} />
        <Route path="/mercados" component={Markets} />
        <Route path="/sobremesas" component={Desserts} />
        <Route path="/farmacias" component={Pharmacies} />
        <Route path="/bebidas" component={Drinks} />
        <Route path="/my-orders" component={MyOrders} />
        <Route path="/minha-conta" component={Profile} />
        <Route path="/orders/:id" component={OrderDetails} />
        <Route path="/store-dashboard">
          <RequireStoreOwner>
            <StoreDashboard />
          </RequireStoreOwner>
        </Route>
        <Route path="/store/manager">
          <RequireStoreOwner>
            <StoreManager />
          </RequireStoreOwner>
        </Route>
        <Route path="/store/settings">
          <RequireStoreOwner>
            <StoreSettings />
          </RequireStoreOwner>
        </Route>
        <Route path="/store/:id" component={StoreDetails} />
        <Route path="/pedidos">
          <RequireStoreOwner>
            <OrdersKanban />
          </RequireStoreOwner>
        </Route>
        <Route path="/pdv">
          <RequireStoreOwner>
            <PDV />
          </RequireStoreOwner>
        </Route>
        <Route path="/financeiro">
          <RequireStoreOwner>
            <Financeiro />
          </RequireStoreOwner>
        </Route>
        <Route path="/reset-password" component={ResetPassword} />
        <Route path="/entregador" component={EntregadorPage} />
        <Route path="/admin/approvals">
          <RequireAdmin>
            <AdminApprovals />
          </RequireAdmin>
        </Route>
        <Route>404 - Página não encontrada</Route>
      </Switch>
        </StoreProvider>
        </DevModalProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
