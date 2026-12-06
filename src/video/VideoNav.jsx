import React, { Component } from "react";
import {
  Routes,
  Route,
  NavLink
} from "react-router-dom";
import { subsOf } from "../sections";
import Skateboarding from "./Skateboarding";
import Why7not from "./Why7not";


const videos = subsOf("video");

class VideoNav extends Component {
  render() {
    return (
        <div>
        	<div className="subNav">
	          <ul>
	  		    {videos.map(({ name, id }) => (
	  		      <li key={id}>
	  		        <NavLink to={`/video/${id}`}>{name}</NavLink>
	  		      </li>
	  		    ))}
	  		  </ul>
  		  </div>
  		  <div className="sub-content">
          <Routes>
            <Route path="skateboarding" element={<Skateboarding/>}/>
            <Route path="why7not" element={<Why7not/>}/>
          </Routes>
  		  </div>
        </div>
    );
  }
}
 
export default VideoNav;