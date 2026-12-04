import React from "react";
import { useDispatch } from "react-redux";
import { useHistory } from "react-router-dom";
import PostDetailsModal from "../../../../Modals/PostDetailsModal/postDetailsModal";
import CloudImage from "../../../../Shared/CloudImage/cloudImage";
import imagePlaceholder from "../../../../../assets/image-placeholder.svg";

import "./postMiddleSection.css";
import { getCommentsWithProfilePicture } from "../../../../../actions/posts";

const PostMiddleSection = ({ post }) => {
  const history = useHistory();
  const dispatch = useDispatch();
  const getComments = () => {
    dispatch(getCommentsWithProfilePicture(post?._id, true));
  };

  return (
    <>
      <div className="postImage-container">
        <button
          type="button"
          className="post-image-btn"
          data-bs-toggle="modal"
          data-bs-target={`#exampleModalCenter${post._id}`}
          onClick={getComments}
        >
          <CloudImage
            src={post?.selectedFile || imagePlaceholder}
            srcSetWidths={[480, 800, 1200]}
            sizes="(max-width: 768px) 100vw, 600px"
            fallback={imagePlaceholder}
            className="card-img-top postImage"
            alt="Post Picture"
          />
        </button>
        <PostDetailsModal post={post} />
      </div>
    </>
  );
};

export default PostMiddleSection;
