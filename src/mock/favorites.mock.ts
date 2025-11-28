// Initialize some favorite stores for demo
export const initializeFavorites = (userService: any) => {
  // Add first 3 stores as favorites
  userService.toggleFavoriteStore(1);
  userService.toggleFavoriteStore(2);
  userService.toggleFavoriteStore(3);
};
