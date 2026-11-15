interface Campaign {
  campaignId: string;
  title: string;
  description: string;
  summary?: string | null;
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
      className="bg-white dark:bg-gray-800 rounded-3xl shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer transform hover:scale-105 overflow-hidden"
    >
      {/* image_url */}
      <div className="relative h-36 md:h-48 w-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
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
      <div className="p-4 md:p-5">
        <h3 className="text-base md:text-lg font-black text-gray-900 dark:text-white mb-2 line-clamp-2 tracking-wider min-h-[3rem] md:min-h-[3.5rem]">
          {campaign.title}
        </h3>
        <p className="text-xs md:text-sm text-gray-600 dark:text-gray-300 mb-4 line-clamp-2 min-h-[2rem] md:min-h-[2.5rem]">
          {campaign.summary || campaign.description}
        </p>

        {/* Progress Bar */}
        <div className="mb-3">
          <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
            <span>Progress</span>
            <span>
              {Math.min(progressPercentage(campaign.collectedAmount, campaign.targetAmount), 100).toFixed(0)}%
            </span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div
              className="bg-green-500 h-2 rounded-full"
              style={{
                width: `${Math.min(progressPercentage(campaign.collectedAmount, campaign.targetAmount), 100)}%`,
              }}
            />
          </div>
        </div>

        {/* Amount Info */}
        <div className="text-sm text-gray-700 dark:text-gray-300">
          <p className="font-semibold text-gray-900 dark:text-white">
            Rp {campaign.collectedAmount?.toLocaleString('id-ID') || '0'}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            dari Rp {campaign.targetAmount?.toLocaleString('id-ID') || '0'}
          </p>
        </div>
      </div>
    </div>
  );
}
