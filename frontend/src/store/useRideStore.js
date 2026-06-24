import { create } from 'zustand';

const useRideStore = create((set) => ({
  currentRide: null,
  rideHistory: [],
  setCurrentRide: (ride) => set({ currentRide: ride }),
  setRideHistory: (rides) => set({ rideHistory: rides }),
  upsertRide: (ride) =>
    set((state) => {
      const updatedHistory = state.rideHistory.filter((item) => item.id !== ride.id);
      if (ride.status === 'completed' || ride.status === 'cancelled') {
        updatedHistory.unshift(ride);
      }
      return {
        currentRide: ride.status === 'completed' || ride.status === 'cancelled' ? null : ride,
        rideHistory: updatedHistory,
      };
    }),
}));

export default useRideStore;

