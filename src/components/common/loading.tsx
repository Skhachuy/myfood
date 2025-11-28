import React from 'react';
import { Box, Spinner } from 'zmp-ui';

interface LoadingProps {
  fullScreen?: boolean;
}

const Loading: React.FC<LoadingProps> = ({ fullScreen = false }) => {
  if (fullScreen) {
    return (
      <Box className="flex items-center justify-center min-h-screen">
        <Spinner />
      </Box>
    );
  }

  return (
    <Box className="flex items-center justify-center py-8">
      <Spinner />
    </Box>
  );
};

export default Loading;