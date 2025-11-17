import React from "react";
import Edit from "../../assets/Edit.svg";
import Trash from "../../assets/Trash.svg";
import type { Update } from "../../types/update";

interface UpdatesListProps {
  updates: Update[];
  isEditMode: boolean;
  onEdit: (update: Update) => void;
  onDelete: (updateId: string, updateTitle: string) => void;
}

const UpdatesList: React.FC<UpdatesListProps> = ({
  updates,
  isEditMode,
  onEdit,
  onDelete,
}) => {
  return (
    <div className="space-y-[15px] max-h-[300px] overflow-y-auto pr-2">
      {updates.length > 0 ? (
        updates.map((update) => (
          <div
            key={update.update_id}
            className="border rounded-lg p-3 bg-white hover:bg-gray-50"
          >
            <div className="flex justify-between items-start mb-2">
              <div className="flex-1">
                <div>
                  <p className="font-semibold text-gray-800">{update.title}</p>
                  <p className="text-sm text-gray-500">
                    {new Date(update.created_at).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                {isEditMode && (
                  <>
                    <button
                      onClick={() => onEdit(update)}
                      className="bg-white p-2 text-gray-600 hover:text-black cursor-pointer"
                      title="Edit"
                    >
                      <img
                        src={Edit}
                        alt="Edit Update"
                        className="w-[20px] h-[20px]"
                      />
                    </button>
                    <button
                      onClick={() => onDelete(update.update_id, update.title)}
                      className="bg-red-500 p-2 text-white hover:bg-red-600 cursor-pointer rounded"
                      title="Delete"
                    >
                      <img
                        src={Trash}
                        alt="Delete Update"
                        className="w-[20px] h-[20px] brightness-0 invert"
                      />
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Description field */}
            <div className="mt-2">
              <p className="text-sm text-gray-600">{update.content}</p>
            </div>
          </div>
        ))
      ) : (
        <p className="text-gray-500 text-center py-4">
          No updates yet for this fundraiser.
        </p>
      )}
    </div>
  );
};

export default UpdatesList;
