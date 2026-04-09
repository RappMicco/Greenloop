import { CollectorContext } from "./collectorContext.js"
import { useState, useReducer } from "react";
import { collectorReducer } from "../reducers/collector-reducer/collectorReducer.js";

const initialState = {
  //dashboard today request
  assigned: {
    data: [{
        _id: "",
        wasteType: "",
        pickupMode: "",
        pickupAddres: "",
        preferredPickupDate: "",
        preferredPickupTime: "",
        fullName: "",
        fullAddress: "",
        status: ""
    }]
  },
  //dashboard counts
  stats: {
    data: {
      total: 0,
      assigned: 0,
      en_route: 0,
      completed: 0,
      cancelled: 0
    }  
  },
  //en_routes for pickup components
  enroute: {
    data: []
  },
  //completed for completed components
  completed: {
    data: [],
    count: 0
  },
  //profile
  profile: {
    success: false,
    data: [
      {
        fullname: "",
        email: "",
        truckDetails: {
            truckNumber: "",
            plateNumber: ""
          },
        assignedTruck: ""
      }
    ]
  },
  // start request
  startEnroute: {
    message: "",
    data: {}
  }

};

const viewInitialState = {
  success: false,
  data: {
    _id: "",
    wasteType: "",
    status: "",
    preferredPickupTime: "",
    preferredPickupDate: "",
    pickupAddress: "",
    location: {
      lat: "",
      lng: ""
    },
    pickupMode: "",
    fullName: "",
    fullAddress: "",
    residentLocation: {
      lat: "",
      lng: ""
    },
  }
};

export const CollectorProvider = ({ children}) => {
  const [ activeMenu, setActiveMenu ] = useState("Dashboard");
  const [view, setView ] = useState(false);
  const [ loading, setLoading ] = useState(false);
  const [ isEditing, setIsEditing ] = useState(false);
  const [ formData, setFormData ] = useState({phone: ""});
  const [ activeTab, setActiveTab ] = useState("today");
  const [ viewRequest, setViewRequest] = useState(viewInitialState);
  const [ position, setPosition ] = useState(null);
  const [confirmStart, setConfirmStart] = useState(null);
  const [ pickupId, setPickupId] = useState("");
  const [ refreshAssigned, setRefreshAssigned ] = useState(null);
  const [ image, setImage ] = useState(null);
  const [selectedPickup, setSelectedPickup] = useState(false);
  const [ proofPreview, setProofPreview ] = useState("");
  const [ refreshStats, setRefreshStats ] = useState(false);
  const [ open, setOpen ] = useState(false);

  //Reducer
  const [ stateCollector, dispatchCollector ] = useReducer(collectorReducer, initialState);
  

  const valueObj = {
    activeMenu, setActiveMenu,
    view, setView,
    loading, setLoading,
    isEditing, setIsEditing,
    formData, setFormData,
    activeTab, setActiveTab,
    viewRequest, setViewRequest,
    position, setPosition,
    confirmStart, setConfirmStart,
    pickupId, setPickupId,
    refreshAssigned, setRefreshAssigned,
    image, setImage,
    selectedPickup, setSelectedPickup,
    proofPreview, setProofPreview,
    refreshStats, setRefreshStats,
    open, setOpen,
    // reducer
    stateCollector, dispatchCollector,
  };


  return (
   <CollectorContext.Provider value={valueObj}>
        {children}
   </CollectorContext.Provider>
  )
};
