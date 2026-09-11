import "./Trips.css";

export const Trips = ({ className }) => {
  return (
    <div className={"trips " + className}>
      <div className="frame-512426">
        <div className="groups">
          <div className="view-details">View Details </div>
          <div className="button">
            <img className="background" src="background0.png" />
            <div className="_1-26">1.26 </div>
          </div>
          <div className="banani-is-faring">Banani to Farmgate </div>
          <div className="_10-30-am">10:30AM </div>
          <div className="apr-4-6">Apr 4.6 </div>
          <div className="upcoming">Upcoming </div>
        </div>
        <div className="groups2">
          <div className="button">
            <img className="background" src="background1.png" />
            <div className="_1-26">1.26 </div>
          </div>
          <div className="banani-is-faring2">Uttara to Dhanmondi </div>
          <div className="_10-30-am2">08:50AM </div>
          <div className="apr-4-6">Apr 4.6 </div>
        </div>
      </div>
      <div className="groups3">
        <div className="unconing">Upcoming </div>
        <div className="_10-30-am3">10:30AM </div>
      </div>
      <img className="image" src="image0.png" />
      <img className="image2" src="image1.png" />
      <div className="april-25">April 24 </div>
      <div className="april-27">April 6 </div>
      <div className="april-26">Upcoming </div>
    </div>
  );
};
