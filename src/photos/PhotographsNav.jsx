import React, { Component } from "react";
import {
  Routes,
  Route,
  NavLink,
  Navigate
} from "react-router-dom";
import { subsOf } from "../sections";
import PhotoSet from "./PhotoSet";
import P2023 from "./P2023";
import P2024 from "./P2024";

const paper = subsOf("photos");

class PhotographsNav extends Component {
  render() {
    return (
        <div>
        	<div className="subNav">
	          <ul>
	  		    {paper.map(({ name, id }) => (
	  		      <li key={id}>
	  		        <NavLink to={`/photos/${id}`}>{name}</NavLink>
	  		      </li>
	  		    ))}
	  		  </ul>
	  		</div>
  		  <div className="sub-content">
          <Routes>
            {["2016", "2017", "2018", "2019", "2021"].map(y => (
              <Route key={y} path={y} element={<PhotoSet id={y}/>}/>
            ))}
            <Route path="2023" element={<P2023/>}/>
            <Route path="2024" element={<P2024/>}/>
            <Route path="tv" element={<PhotoSet id="tv" label="TV"/>}/>
            {/* old links */}
            <Route path="paris" element={<Navigate to="/photos/tv" replace/>}/>
          </Routes>
  		  </div>
        </div>
    );
  }
}
 
export default PhotographsNav;