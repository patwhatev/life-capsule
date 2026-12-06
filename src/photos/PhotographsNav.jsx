import React, { Component } from "react";
import {
  Routes,
  Route,
  NavLink
} from "react-router-dom";
import { subsOf } from "../sections";
import P2017 from "./P2017";
import P2018 from "./P2018";
import P2019 from "./P2019";
import P2023 from "./P2023";
import P2024 from "./P2024";
import Paris from "./Paris";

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
            <Route path="2017" element={<P2017/>}/>
            <Route path="2018" element={<P2018/>}/>
            <Route path="2019" element={<P2019/>}/>
            <Route path="2023" element={<P2023/>}/>
            <Route path="2024" element={<P2024/>}/>
            <Route path="paris" element={<Paris/>}/>
          </Routes>
  		  </div>
        </div>
    );
  }
}
 
export default PhotographsNav;