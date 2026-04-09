const LOADASSIGNEDPICKUPREQUEST = "LOADASSIGNEDPICKUPREQUEST";
const LOAD_STATS = "LOAD_STATS";
const LOAD_ENROUTE_STATS = "LOAD_ENROUTE_STATS";
const LOAD_COMPLETED_REQUEST = "LOAD_COMPLETED_REQUEST";
const LOAD_PROFILE = "LOAD_PROFILE";
const UPDATE_PROFILE = "UPDATE_PROFILE";
const START_REQUEST = "START_REQUEST";
const RESET = "RESET";

export const collectorReducer = (state, action) => {
    switch (action.type) {
        case LOADASSIGNEDPICKUPREQUEST:
            return {
                ...state,
                assigned: action.payload,
                count: action.payload.count,
            };

        case LOAD_STATS:
            return {
                ...state,
                stats: action.payload
            };

        case LOAD_ENROUTE_STATS:
            return {
                ...state,
                enroute: action.payload
            };

        case LOAD_COMPLETED_REQUEST:
            return {
                ...state,
                completed: action.payload
            };

        case LOAD_PROFILE:
            return {
                ...state,
                profile: action.payload,
                success: action.payload.success
            };

        case UPDATE_PROFILE:
            return {
                ...state,
                profile: {
                    ...state.profile,
                    data: [
                        {
                            ...state.profile.data[0],
                            ...action.payload
                        },
                    ],
                },
            };

        case START_REQUEST:
            return {
                ...state,
                startEnroute: action.payload
            };
        
        case RESET: 
            return {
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

        default:
        return state;
    }
};
