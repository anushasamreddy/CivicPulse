const API_BASE = "/api";
const form = document.getElementById("issueForm");
const message = document.getElementById("formMessage");
const submitBtn = document.getElementById("submitBtn");
const latitudeInput = document.getElementById("latitude");
const longitudeInput = document.getElementById("longitude");
const locationSelection = document.getElementById("locationSelection");
function getToken(){ return sessionStorage.getItem("civicpulseToken"); }
if (!getToken()) window.location.replace("index.html");
async function readResponse(response){ const text=await response.text(); try{return JSON.parse(text);}catch(e){throw new Error("Unexpected server response. Check that the backend is running.");} }
function handleUnauthorized(){sessionStorage.removeItem("civicpulseToken");sessionStorage.removeItem("civicpulseUser");window.location.replace("index.html");}
const reportMap=L.map("reportMap").setView([17.385,78.4867],12);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:'&copy; OpenStreetMap contributors'}).addTo(reportMap);
let selectedMarker=null;
reportMap.on("click",function(event){const latitude=event.latlng.lat,longitude=event.latlng.lng;latitudeInput.value=latitude.toFixed(7);longitudeInput.value=longitude.toFixed(7);if(selectedMarker)selectedMarker.setLatLng(event.latlng);else selectedMarker=L.marker(event.latlng).addTo(reportMap);selectedMarker.bindPopup("Selected issue location").openPopup();locationSelection.textContent=`Location selected: ${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;});
form.addEventListener("submit",async function(event){event.preventDefault();if(!getToken()){window.location.replace("index.html");return;}
 const data={title:document.getElementById("title").value.trim(),description:document.getElementById("description").value.trim(),location:document.getElementById("address").value.trim(),latitude:latitudeInput.value,longitude:longitudeInput.value};
 if(!data.title||!data.description||!data.location){message.textContent="Please fill in the title, description and address.";return;}
 if(!data.latitude||!data.longitude){message.textContent="Please click the map to select the issue location.";locationSelection.textContent="A location is required. Click the map to place a marker.";return;}
 submitBtn.disabled=true;message.textContent="Evaluating title and description with the SVM model and routing your complaint…";
 try{const response=await fetch(`${API_BASE}/issues`,{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${getToken()}`},body:JSON.stringify(data)});const result=await readResponse(response);if(response.status===401){handleUnauthorized();return;}if(!response.ok)throw new Error(result.message||"Issue submission failed.");message.textContent=`Success! Issue ID: ${result.issue_id}. Department: ${result.predicted_department}. ${result.routing_source && result.routing_source !== "SVM" ? "The SVM service was unavailable, so fallback routing was used. Start the ML service for model-based predictions." : "Routed using the SVM model."}`;form.reset();latitudeInput.value="";longitudeInput.value="";if(selectedMarker){reportMap.removeLayer(selectedMarker);selectedMarker=null;}locationSelection.textContent="No map location selected yet.";
 }catch(error){console.error("Issue submission error:",error);message.textContent=error.message;}finally{submitBtn.disabled=false;}});
