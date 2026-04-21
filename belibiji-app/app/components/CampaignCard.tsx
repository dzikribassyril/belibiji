interface Campaign {
  campaignId: string;
  title: string;
  description: string;
  targetAmount: number;
  collectedAmount: number;
  image_url?: string;
  category?: string;
}

interface CampaignCardProps {
  campaign: Campaign;
  onClick: (campaignId: string) => void;
}

const progressPercentage = (collected: number, target: number) => {
  return target > 0 ? (collected / target) * 100 : 0;
};

export default function CampaignCard({ campaign, onClick }: CampaignCardProps) {
  return (
    <div
      onClick={() => onClick(campaign.campaignId)}
      className="bg-white rounded-3xl shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer transform hover:scale-105 overflow-hidden"
    >
      {/* image_url */}
      <div className="relative h-48 w-full bg-gray-200 overflow-hidden">
        {campaign.image_url ? (
          <img
            src={campaign.image_url}
            alt={campaign.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center">
            <span className="text-white text-4xl">🌱</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5">
        <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2">
          {campaign.title}
        </h3>
        <p className="text-sm text-gray-600 mb-4 line-clamp-2">
          {campaign.description}
        </p>

        {/* Progress Bar */}
        <div className="mb-3">
          <div className="flex justify-between text-xs text-gray-500 mb-1">
            <span>Progress</span>
            <span>
              {Math.min(progressPercentage(campaign.collectedAmount, campaign.targetAmount), 100).toFixed(0)}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-green-500 h-2 rounded-full"
              style={{
                width: `${Math.min(progressPercentage(campaign.collectedAmount, campaign.targetAmount), 100)}%`,
              }}
            />
          </div>
        </div>

        {/* Amount Info */}
        <div className="text-sm text-gray-700">
          <p className="font-semibold">
            Rp {campaign.collectedAmount?.toLocaleString('id-ID') || '0'}
          </p>
          <p className="text-xs text-gray-500">
            dari Rp {campaign.targetAmount?.toLocaleString('id-ID') || '0'}
          </p>
        </div>
      </div>
    </div>
  );
}
