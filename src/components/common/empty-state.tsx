import React from 'react';
import { Box, Text, Icon } from 'zmp-ui';

interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  icon = 'zi-box',
  title,
  description,
}) => {
  return (
    <Box className="flex flex-col items-center justify-center py-12 px-4">
      <Icon icon={icon} size={64} className="text-gray-300 mb-4" />
      <Text.Title size="large" className="text-gray-600 mb-2">
        {title}
      </Text.Title>
      {description && (
        <Text size="small" className="text-gray-400 text-center">
          {description}
        </Text>
      )}
    </Box>
  );
};

export default EmptyState;