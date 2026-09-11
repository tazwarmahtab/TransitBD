import "./TripsPage.css";
import { Trips } from "../Trips/Trips.jsx";

export const TripsPage = ({ className }) => {
  return (
    <div className={"trips-page " + className}>
      <div className="background"></div>
      <div className="group-33876">
        <div className="group-33873">
          <div className="ellipse-579"></div>
          <img className="ellipse-36" src="ellipse-360.png" />
        </div>
      </div>
      <div className="trips">Trips </div>
      <div className="groups">
        <div className="profile">Profile </div>
        <img className="image" src="image0.png" />
      </div>
      <div className="groups2">
        <img className="trips2" src="trips1.png" />
        <img className="image2" src="image1.png" />
      </div>
      <div className="groups3">
        <div className="wallet">Wallet </div>
        <div className="image3"></div>
      </div>
      <div className="groups4">
        <img className="home" src="home0.png" />
        <img className="image4" src="image3.png" />
      </div>
      <div className="background2"></div>
      <div className="background3"></div>
      <div className="background4"></div>
      <div className="background5"></div>
      <div className="nagad">Upcoming </div>
      <div className="nagad2">Past </div>
      <Trips className="trips-instance"></Trips>
    </div>
  );
};
