import React from "react";

import PostUpperSection from "../../Home/MiddleSection/Posts/PostUpperSection/postUpperSection";
import PostLowerSectionModal from "./PostLowerSectionModal/PostLowerSectionModal";
import CloudImage from "../CloudImage/cloudImage";
import imagePlaceholder from "../../../assets/image-placeholder.svg";

import "./postDetails.css";

const PostDetails = ({ post, profileDetails, setComments }) => {
  return (
    <>
      <div className="gap-3">
        <div className="card col mx-auto">
          <div className="d-flex flex-column flex-md-row  postDetails-custom">
            {/* Upper/Left Section */}
            <div className="col-sm-12 col-md-6 ps-0">
              <PostUpperSection post={post} profileDetails={profileDetails} />
              <CloudImage
                src={post?.selectedFile || imagePlaceholder}
                srcSetWidths={[480, 800, 1200]}
                sizes="(max-width: 768px) 100vw, 50vw"
                fallback={imagePlaceholder}
                className="card-img-top postImage"
                alt="Post Picture"
              />
            </div>
            {/* Lower/Right Section */}
            <div className="col-sm-12 col-md-6 customLowerRight">
              <PostLowerSectionModal
                post={post}
                profileDetails={profileDetails}
                setComments={setComments}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default PostDetails;
