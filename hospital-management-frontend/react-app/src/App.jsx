import { BrowserRouter, Route, Switch, Redirect } from "react-router-dom";

import Auth from "./components/Auth";
import Navbar from "./components/Navbar";
import Dashboard from "./components/Dashboard";
import Patients from "./components/Patients";
import Doctors from "./components/Doctors";
import Appointments from "./components/Appointments";
import Bills from "./components/Bills";
import MedicalRecords from "./components/MedicalRecords";
import NotFound from "./components/NotFound";
import ProtectedRoute from "./components/ProtectedRoute";

import "./App.css";

/**
 * App Component (NxtWave react-router-dom Architecture)
 * -----------------------------------------------------
 * 1. Configures BrowserRouter, Switch, Route, and ProtectedRoute.
 * 2. Manages application-wide URL routes and authentication guards.
 */
const App = () => (
  <BrowserRouter>
    <div className="app-container">
      <Navbar />
      <main>
        <Switch>
          <Route exact path="/login" component={Auth} />
          <ProtectedRoute exact path="/" component={Dashboard} />
          <ProtectedRoute exact path="/patients" component={Patients} />
          <ProtectedRoute exact path="/doctors" component={Doctors} />
          <ProtectedRoute exact path="/appointments" component={Appointments} />
          <ProtectedRoute exact path="/bills" component={Bills} />
          <ProtectedRoute exact path="/records" component={MedicalRecords} />
          <Route path="/not-found" component={NotFound} />
          <Redirect to="/not-found" />
        </Switch>
      </main>
    </div>
  </BrowserRouter>
);

export default App;
