
const ActivitiesService = require('../services/ActivitiesService');
const PlaylistsService = require('../services/PlaylistsService');
const { AuthorizationError } = require('../utils/error');

class ActivitiesHandler {
  constructor(playlistsService) {
    this._activitiesService = new ActivitiesService();
    this._playlistsService = playlistsService;
  }

  async getPlaylistActivitiesHandler(req, res, next) {
    try {
      console.log('=== GET /playlists/:id/activities ===');
      const { id: playlistId } = req.params;
      const { id: userId } = req.user;

      console.log(`Request: user ${userId} accessing playlist ${playlistId}`);
    
    
      try {
        const playlist = await this._playlistsService.getPlaylistById(playlistId);
        console.log(`Playlist found: ${playlistId}, owner: ${playlist.owner}`);
      } catch (error) {
        if (error.name === 'NotFoundError') {
          console.log(`Playlist ${playlistId} not found, returning 404`);
          throw error; 
        }
        throw error;
      }
    
      
      console.log(`Checking access for user ${userId} to playlist ${playlistId}`);
      const hasAccess = await this._playlistsService.verifyPlaylistAccess(playlistId, userId);
    
      if (!hasAccess) {
        console.log(` Access DENIED: user ${userId} has no access to playlist ${playlistId}`);
        throw new AuthorizationError('You are not allowed to access this playlist');
      }
    
      console.log(' Access GRANTED, fetching activities');
      const activities = await this._activitiesService.getActivitiesByPlaylistId(playlistId);
    
      return res.status(200).json({
        status: 'success',
        data: {
          playlistId,
          activities: activities.map(activity => ({
            username: activity.username,
            title: activity.title,
            action: activity.action,
            time: activity.time
          }))
        }
      });
    } catch (error) {
      console.error('GET activities error:', error.name, '-', error.message);
      next(error);
    }
  }
}

module.exports = ActivitiesHandler;